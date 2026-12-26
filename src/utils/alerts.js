import { DAYS, PERIODS } from '../constants/academic'
import { detectDefenseConflicts, detectEventConflicts, detectExamConflicts, detectScheduleConflicts, getTeacherWeeklyHours } from './conflictDetection'
import { buildConflictContext } from '../services/teacherService'
import { plural } from './text'

const slotLabel = (entry) => `${DAYS[entry.day]?.label ?? ''} ${PERIODS[entry.period]?.code ?? ''}`

/** Contrôle l’ensemble des réservations enregistrées et liste ce qui demande une action. */
export function computeAlerts(data, today) {
  if (!data) return []
  const ctx = buildConflictContext(data)
  const alerts = []
  const seen = new Set()
  const conflict = (id, otherId, title, message, to) => {
    const key = [id, otherId ?? message].sort().join('|') + title
    if (seen.has(key)) return
    seen.add(key)
    alerts.push({ id: key, level: 'danger', title, message, to })
  }

  for (const entry of data.scheduleEntries ?? []) {
    for (const c of detectScheduleConflicts(entry, data.scheduleEntries, ctx)) {
      conflict(entry.id, c.entryId, c.title, c.message, `/emploi-du-temps?enseignant=${entry.teacherId}`)
    }
    const group = data.groups.find((g) => g.id === entry.groupId)
    const room = data.rooms.find((r) => r.id === entry.roomId)
    if (group?.size && room?.capacity && Number(group.size) > Number(room.capacity)) {
      alerts.push({
        id: `capacity-${entry.id}`, level: 'warning', title: 'Capacité insuffisante',
        message: `${group.name} (${group.size} étudiants) en ${room.name} (${room.capacity} places) — ${slotLabel(entry)}`,
        to: `/emploi-du-temps?groupe=${group.id}`,
      })
    }
  }

  const exams = (data.examinations ?? []).filter((e) => e.examDate >= today)
  for (const exam of exams) {
    for (const c of detectExamConflicts(exam, exams, ctx)) conflict(`exam-${exam.id}`, null, c.title, c.message, '/examens')
    const group = data.groups.find((g) => g.id === exam.groupId)
    const room = data.rooms.find((r) => r.id === exam.roomId)
    if (group?.size && room?.capacity && Number(group.size) > Number(room.capacity)) {
      alerts.push({
        id: `capacity-${exam.id}`, level: 'warning', title: 'Capacité insuffisante (examen)',
        message: `${exam.title} : ${group.size} étudiants pour ${room.capacity} places en ${room.name}`, to: '/examens',
      })
    }
  }

  const events = (data.events ?? []).filter((e) => e.eventDate >= today)
  const defenses = (data.defenses ?? []).filter((d) => d.defenseDate >= today)
  for (const event of events) {
    for (const c of detectEventConflicts(event, [...events, ...defenses])) conflict(`event-${event.id}`, null, c.title, c.message, '/evenements')
  }
  for (const defense of defenses) {
    for (const c of detectDefenseConflicts(defense, defenses, [])) conflict(`defense-${defense.id}`, null, c.title, c.message, '/evenements?onglet=soutenances')
  }

  for (const teacher of data.teachers ?? []) {
    const hours = getTeacherWeeklyHours(data.scheduleEntries ?? [], teacher.id)
    const max = teacher.maxHours ?? 20
    if (hours > max) {
      alerts.push({
        id: `hours-${teacher.id}`, level: 'warning', title: 'Charge horaire dépassée',
        message: `${teacher.firstName} ${teacher.lastName} : ${hours} h planifiées pour un maximum de ${max} h`, to: `/emploi-du-temps?enseignant=${teacher.id}`,
      })
    }
  }
  return alerts.sort((a, b) => (a.level === b.level ? 0 : a.level === 'danger' ? -1 : 1))
}

/** Éléments qui empêchent la suppression d’une fiche du catalogue. */
export function describeReferences(data, field, id) {
  const count = (list, keys) => (list ?? []).filter((row) => keys.some((key) => row[key] === id)).length
  const keys = { courseId: ['courseId'], groupId: ['groupId'], roomId: ['roomId'], teacherId: ['teacherId', 'supervisorId', 'organizerId'] }[field]
  return [
    [count(data?.scheduleEntries, keys), 'séance'],
    [count(data?.examinations, keys), 'examen'],
    [count(data?.events, keys), 'événement'],
    [count(data?.defenses, keys), 'soutenance'],
    [field === 'teacherId' ? count(data?.courses, keys) : 0, 'matière'],
  ].filter(([n]) => n > 0).map(([n, label]) => plural(n, label)).join(', ')
}
