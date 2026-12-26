import { addDays, differenceInMinutes, set } from 'date-fns'
import { DAYS, PERIODS } from '../constants/academic'
import { matchesSearch } from './text'
import { dayIndexOf, formatTime, minutesOf, toISODate } from './dates'
import { timeToMinutes } from './conflictDetection'

export const TYPE_TONES = { Cours: 'primary', TD: 'success', TP: 'warning', Examen: 'danger', Événement: 'info' }
export const TYPE_ORDER = ['Cours', 'TD', 'TP', 'Examen', 'Événement']

const bySlot = (a, b) =>
  a.day - b.day || timeToMinutes(a.start) - timeToMinutes(b.start) || a.groupName.localeCompare(b.groupName, 'fr', { numeric: true })

export const addMinutes = (time, minutes) => {
  const total = Math.min(timeToMinutes(time) + Number(minutes || 0), 23 * 60 + 59)
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

function describe(data) {
  const index = (list) => new Map((list ?? []).map((row) => [row.id, row]))
  const courses = index(data.courses)
  const groups = index(data.groups)
  const rooms = index(data.rooms)
  const teachers = index(data.teachers)
  return (item) => {
    const course = courses.get(item.courseId)
    const group = groups.get(item.groupId)
    const room = rooms.get(item.roomId)
    const teacher = teachers.get(item.teacherId)
    const result = {
      ...item,
      levelCode: item.levelCode ?? group?.levelCode ?? '',
      specialtyCode: item.specialtyCode ?? group?.specialtyCode ?? '',
      semester: group?.semester ?? '',
      title: item.title ?? course?.name ?? 'Matière non précisée',
      code: course?.code ?? '',
      courseName: course?.name ?? '',
      groupName: group?.name ?? '',
      groupSize: group?.size ?? null,
      roomName: room?.name ?? item.location ?? '',
      roomCapacity: room?.capacity ?? null,
      teacherName: teacher ? `${teacher.firstName} ${teacher.lastName}` : '',
    }
    result.searchText = [
      result.title, result.code, result.courseName, result.teacherName, result.roomName, room?.code,
      result.groupName, group?.code, result.type, item.category, DAYS[result.day]?.label, PERIODS[result.period]?.code,
    ].filter(Boolean).join(' ')
    return result
  }
}

/** Séances hebdomadaires, triées par jour puis par horaire. */
export function buildSessions(data) {
  const complete = describe(data)
  return (data.scheduleEntries ?? []).map((entry) => {
    const period = PERIODS[Number(entry.period)]
    return complete({
      kind: 'session', id: entry.id, record: entry,
      day: Number(entry.day), period: Number(entry.period), start: period?.start, end: period?.end,
      type: entry.sessionType, courseId: entry.courseId, groupId: entry.groupId,
      teacherId: entry.teacherId, roomId: entry.roomId, notes: entry.notes,
    })
  }).sort(bySlot)
}

/** Examens, événements et soutenances datés de la semaine affichée. */
export function buildDatedItems(data, weekStart) {
  const complete = describe(data)
  const days = new Map(DAYS.map((day) => [toISODate(addDays(weekStart, day.id)), day.id]))
  const exams = (data.examinations ?? []).filter((exam) => days.has(exam.examDate)).map((exam) => complete({
    kind: 'exam', id: exam.id, record: exam, title: exam.title, category: exam.type, type: 'Examen',
    day: days.get(exam.examDate), date: exam.examDate, period: Number(exam.period),
    start: PERIODS[exam.period]?.start, end: addMinutes(PERIODS[exam.period]?.start, exam.duration),
    levelCode: exam.levelCode, specialtyCode: exam.specialtyCode, courseId: exam.courseId, groupId: exam.groupId,
    teacherId: exam.teacherId, roomId: exam.roomId,
  }))
  const events = (data.events ?? []).filter((event) => days.has(event.eventDate)).map((event) => complete({
    kind: 'event', id: event.id, record: event, title: event.title, category: event.category, type: 'Événement',
    day: days.get(event.eventDate), date: event.eventDate, start: formatTime(event.startTime), end: formatTime(event.endTime),
    teacherId: event.organizerId, roomId: event.roomId, location: event.location, notes: event.description,
  }))
  const defenses = (data.defenses ?? []).filter((defense) => days.has(defense.defenseDate)).map((defense) => complete({
    kind: 'defense', id: defense.id, record: defense, title: defense.title, category: 'Soutenance', type: 'Événement',
    day: days.get(defense.defenseDate), date: defense.defenseDate, start: formatTime(defense.startTime), end: formatTime(defense.endTime),
    levelCode: defense.levelCode, specialtyCode: defense.specialtyCode, teacherId: defense.supervisorId, roomId: defense.roomId,
  }))
  return [...exams, ...events, ...defenses].sort(bySlot)
}

export const sortItems = (items) => [...items].sort(bySlot)

/** Éléments sans séance : ils doivent rester proposés dans les filtres. */
export function buildFilterSource(data, items) {
  return [
    ...items,
    ...(data.groups ?? []).map((g) => ({ levelCode: g.levelCode, specialtyCode: g.specialtyCode, semester: g.semester, groupId: g.id })),
    ...(data.teachers ?? []).map((t) => ({ teacherId: t.id })),
    ...(data.rooms ?? []).map((r) => ({ roomId: r.id })),
    ...(data.courses ?? []).map((c) => ({ levelCode: c.levelCode, specialtyCode: c.specialtyCode, courseId: c.id })),
  ]
}

export const searchItems = (items, term) => (term ? items.filter((item) => matchesSearch(item.searchText, term)) : items)

/** Position d’une séance par rapport à maintenant, pour un jour donné. */
export function sessionStatus(item, date, now) {
  if (toISODate(date) !== toISODate(now)) return null
  const current = minutesOf(now)
  const start = timeToMinutes(item.start)
  const end = timeToMinutes(item.end)
  if (current >= end) return { state: 'past' }
  if (current >= start) return { state: 'current', minutes: end - current, progress: (current - start) / (end - start) }
  return { state: 'upcoming', minutes: start - current }
}

/** Séance en cours, sinon prochaine séance dans les sept jours. */
export function findNextSession(sessions, now) {
  const today = dayIndexOf(now)
  const current = minutesOf(now)
  for (let offset = 0; offset <= 7; offset += 1) {
    const day = (today + offset) % 7
    const candidates = sessions.filter((s) => s.day === day && (offset > 0 || timeToMinutes(s.end) > current))
    if (!candidates.length) continue
    const [first] = [...candidates].sort(bySlot)
    const date = addDays(now, offset)
    const [hours, minutes] = first.start.split(':').map(Number)
    const startsAt = set(date, { hours, minutes, seconds: 0, milliseconds: 0 })
    const isCurrent = offset === 0 && timeToMinutes(first.start) <= current
    return {
      session: first,
      date,
      offset,
      isCurrent,
      minutes: isCurrent ? timeToMinutes(first.end) - current : Math.max(0, differenceInMinutes(startsAt, set(now, { seconds: 0, milliseconds: 0 }))),
      parallel: candidates.filter((s) => s.start === first.start).length - 1,
    }
  }
  return null
}

/** Créneau en cours ou, à défaut, prochain créneau ouvré. */
export function currentOrNextSlot(now) {
  const day = dayIndexOf(now)
  if (day < DAYS.length) {
    const current = minutesOf(now)
    const period = PERIODS.find((p) => timeToMinutes(p.end) > current)
    if (period) return { day, period: period.id, isCurrent: timeToMinutes(period.start) <= current }
  }
  return { day: day + 1 < DAYS.length ? day + 1 : 0, period: 0, isCurrent: false }
}
