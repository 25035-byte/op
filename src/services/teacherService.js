import { insertRecord, updateRecord, deleteRecord } from '../lib/repository'
import { detectScheduleConflicts, getTeacherWeeklyHours } from '../utils/conflictDetection'

export const getTeacherById = (teachers, id) => teachers.find((t) => t.id === id)
export const getTeacherName = (teachers, id) => {
  const t = getTeacherById(teachers, id)
  return t ? `${t.firstName} ${t.lastName}` : 'Non assigné'
}

export const getEntriesForTeacher = (entries, teacherId) =>
  entries.filter((e) => e.teacherId === teacherId)

export const getTeacherAvailability = (entries, teacherId, day, period) =>
  entries.find((e) => e.teacherId === teacherId && Number(e.day) === Number(day) && Number(e.period) === Number(period)) ?? null

export const getTeacherHours = (entries, teacherId) =>
  getTeacherWeeklyHours(entries, teacherId)

export const validateTeacherSchedule = (candidate, dataset) =>
  detectScheduleConflicts(candidate, dataset.scheduleEntries, buildConflictContext(dataset))

export function buildConflictContext(dataset) {
  return {
    teacherName: (id) => getTeacherName(dataset.teachers, id),
    roomName: (id) => dataset.rooms.find((r) => r.id === id)?.name ?? 'Salle',
    groupName: (id) => dataset.groups.find((g) => g.id === id)?.name ?? 'Groupe',
    courseLabel: (id) => {
      const c = dataset.courses.find((x) => x.id === id)
      return c ? `${c.code} – ${c.name}` : ''
    },
  }
}

export async function saveTeacher(payload) {
  return payload.id
    ? updateRecord('teachers', payload.id, payload)
    : insertRecord('teachers', payload)
}

export async function removeTeacher(id) {
  return deleteRecord('teachers', id)
}
