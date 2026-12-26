import { insertRecord, updateRecord, deleteRecord } from '../lib/repository'
import { detectScheduleConflicts } from '../utils/conflictDetection'
import { buildConflictContext } from './teacherService'
import { matchesSearch } from '../utils/text'

export const getEntriesForTeacher = (entries, teacherId) =>
  entries.filter((e) => e.teacherId === teacherId)

export const getEntriesForGroup = (entries, groupId) =>
  entries.filter((e) => e.groupId === groupId)

export const getEntriesForDayPeriod = (entries, day, period) =>
  entries.filter((e) => Number(e.day) === Number(day) && Number(e.period) === Number(period))

export const searchScheduleEntries = (entries, term, dataset) => {
  if (!term.trim()) return entries
  const ctx = buildConflictContext(dataset)
  return entries.filter((e) => {
    const haystack = [
      ctx.teacherName(e.teacherId),
      ctx.roomName(e.roomId),
      ctx.groupName(e.groupId),
      ctx.courseLabel(e.courseId),
      e.sessionType,
    ].join(' ')
    return matchesSearch(haystack, term)
  })
}

export function checkScheduleEntry(candidate, dataset) {
  return detectScheduleConflicts(candidate, dataset.scheduleEntries, buildConflictContext(dataset))
}

export async function persistScheduleEntry(candidate, dataset) {
  const conflicts = checkScheduleEntry(candidate, dataset)
  if (conflicts.length) return { ok: false, conflicts }
  const saved = candidate.id
    ? await updateRecord('scheduleEntries', candidate.id, candidate)
    : await insertRecord('scheduleEntries', candidate)
  return { ok: true, record: saved }
}

export async function removeScheduleEntry(id) {
  return deleteRecord('scheduleEntries', id)
}
