import { DAYS, PERIODS } from '../constants/academic'

export const getDayLabel = (day) => DAYS.find((d) => d.id === Number(day))?.label ?? 'Jour inconnu'
export const getPeriod = (period) => PERIODS.find((p) => p.id === Number(period))

export function timeToMinutes(time) {
  if (!time) return 0
  const [h, m] = String(time).split(':').map(Number)
  return (h || 0) * 60 + (m || 0)
}

export function rangesOverlap(startA, endA, startB, endB) {
  const a1 = timeToMinutes(startA)
  const a2 = timeToMinutes(endA)
  const b1 = timeToMinutes(startB)
  const b2 = timeToMinutes(endB)
  return a1 < b2 && b1 < a2
}

function describeEntry(entry, ctx = {}) {
  const teacher = ctx.teacherName?.(entry.teacherId) ?? entry.teacherName ?? 'Enseignant'
  const group = ctx.groupName?.(entry.groupId) ?? entry.groupName ?? 'Groupe'
  const room = ctx.roomName?.(entry.roomId) ?? entry.roomName ?? 'Salle'
  const course = ctx.courseLabel?.(entry.courseId) ?? entry.courseLabel ?? ''
  const day = getDayLabel(entry.day)
  const period = getPeriod(entry.period)?.code ?? `P${Number(entry.period) + 1}`
  return `${course ? `${course} · ` : ''}${group} (${teacher}, ${room}) — ${day} ${period}`
}

export function detectScheduleConflicts(candidate, entries = [], ctx = {}) {
  const conflicts = []
  const day = Number(candidate.day)
  const period = Number(candidate.period)
  const ignoreId = candidate.id

  for (const entry of entries) {
    if (ignoreId && entry.id === ignoreId) continue
    if (Number(entry.day) !== day || Number(entry.period) !== period) continue
    const label = describeEntry(entry, ctx)

    if (candidate.teacherId && entry.teacherId === candidate.teacherId) {
      conflicts.push({
        type: 'teacher',
        title: 'Enseignant déjà occupé',
        message: `${ctx.teacherName?.(candidate.teacherId) ?? 'Cet enseignant'} a déjà une séance sur ce créneau : ${label}`,
        entryId: entry.id,
      })
    }
    if (candidate.roomId && entry.roomId === candidate.roomId) {
      conflicts.push({
        type: 'room',
        title: 'Salle déjà occupée',
        message: `${ctx.roomName?.(candidate.roomId) ?? 'Cette salle'} est déjà réservée sur ce créneau : ${label}`,
        entryId: entry.id,
      })
    }
    if (candidate.groupId && entry.groupId === candidate.groupId) {
      conflicts.push({
        type: 'group',
        title: 'Groupe déjà en cours',
        message: `${ctx.groupName?.(candidate.groupId) ?? 'Ce groupe'} a déjà un cours sur ce créneau : ${label}`,
        entryId: entry.id,
      })
    }
  }
  return conflicts
}

export function detectExamConflicts(candidate, exams = [], ctx = {}) {
  const conflicts = []
  const date = candidate.examDate
  const period = Number(candidate.period)
  const ignoreId = candidate.id

  for (const exam of exams) {
    if (ignoreId && exam.id === ignoreId) continue
    if (exam.examDate !== date || Number(exam.period) !== period) continue
    const label = `${exam.title ?? ''} (${ctx.roomName?.(exam.roomId) ?? exam.roomName ?? 'Salle'})`

    if (candidate.roomId && exam.roomId === candidate.roomId) {
      conflicts.push({ type: 'room', title: 'Salle d’examen déjà réservée', message: `${label} occupe déjà cette salle à la même date et au même créneau.` })
    }
    if (candidate.groupId && exam.groupId === candidate.groupId) {
      conflicts.push({ type: 'group', title: 'Groupe déjà convoqué', message: `${label} concerne déjà ce groupe au même créneau.` })
    }
    if (candidate.supervisorId && (exam.supervisorId === candidate.supervisorId || exam.teacherId === candidate.supervisorId)) {
      conflicts.push({ type: 'supervisor', title: 'Surveillant déjà affecté', message: `${label} mobilise déjà ce surveillant.` })
    }
  }
  return conflicts
}

export function detectEventConflicts(candidate, events = []) {
  const conflicts = []
  const ignoreId = candidate.id
  const start = candidate.startTime
  const end = candidate.endTime
  const date = candidate.eventDate ?? candidate.defenseDate

  for (const item of events) {
    if (ignoreId && item.id === ignoreId) continue
    if ((item.eventDate ?? item.defenseDate) !== date) continue
    if (!rangesOverlap(start, end, item.startTime, item.endTime)) continue
    const sameRoom = candidate.roomId && item.roomId && candidate.roomId === item.roomId
    const sameLocation = !candidate.roomId && !item.roomId && candidate.location && item.location && candidate.location.trim().toLowerCase() === item.location.trim().toLowerCase()
    if (sameRoom || sameLocation) {
      conflicts.push({
        type: 'location',
        title: 'Lieu déjà réservé',
        message: `« ${item.title} » se déroule déjà à ce lieu sur la même plage horaire (${item.startTime}–${item.endTime}).`,
      })
    }
  }
  return conflicts
}

export function detectDefenseConflicts(candidate, defenses = [], events = []) {
  return detectEventConflicts(
    { ...candidate, eventDate: candidate.defenseDate },
    [...defenses, ...events],
  )
}

export function getTeacherWeeklyHours(entries, teacherId) {
  return entries.filter((e) => e.teacherId === teacherId).length
}

export function getCellOccupancy(entries, day, period) {
  return entries.filter((e) => Number(e.day) === Number(day) && Number(e.period) === Number(period))
}

export function isSlotFree(entries, { teacherId, roomId, groupId, day, period, ignoreId }) {
  return detectScheduleConflicts({ teacherId, roomId, groupId, day, period, id: ignoreId }, entries).length === 0
}

export function formatConflictMessage(conflicts) {
  return conflicts.map((c) => `• ${c.title} : ${c.message}`).join('\n')
}
