import { insertRecord, updateRecord, deleteRecord } from '../lib/repository'
import { detectExamConflicts } from '../utils/conflictDetection'
import { buildConflictContext } from './teacherService'

export function checkExamConflicts(candidate, dataset) {
  return detectExamConflicts(candidate, dataset.examinations, buildConflictContext(dataset))
}

export async function persistExamination(candidate, dataset) {
  const conflicts = checkExamConflicts(candidate, dataset)
  if (conflicts.length) return { ok: false, conflicts }
  const saved = candidate.id
    ? await updateRecord('examinations', candidate.id, candidate)
    : await insertRecord('examinations', candidate)
  return { ok: true, record: saved }
}

export async function removeExamination(id) {
  return deleteRecord('examinations', id)
}
