import { insertRecord, updateRecord, deleteRecord } from '../lib/repository'
import { detectEventConflicts, detectDefenseConflicts } from '../utils/conflictDetection'

export function checkEventConflicts(candidate, dataset) {
  return detectEventConflicts(candidate, [...(dataset.events ?? []), ...(dataset.defenses ?? [])])
}

export function checkDefenseConflicts(candidate, dataset) {
  return detectDefenseConflicts(candidate, dataset.defenses, dataset.events)
}

export async function persistEvent(candidate, dataset) {
  const conflicts = checkEventConflicts(candidate, dataset)
  if (conflicts.length) return { ok: false, conflicts }
  const saved = candidate.id
    ? await updateRecord('events', candidate.id, candidate)
    : await insertRecord('events', candidate)
  return { ok: true, record: saved }
}

export async function persistDefense(candidate, dataset) {
  const conflicts = checkDefenseConflicts(candidate, dataset)
  if (conflicts.length) return { ok: false, conflicts }
  const saved = candidate.id
    ? await updateRecord('defenses', candidate.id, candidate)
    : await insertRecord('defenses', candidate)
  return { ok: true, record: saved }
}

export async function removeEvent(id) {
  return deleteRecord('events', id)
}

export async function removeDefense(id) {
  return deleteRecord('defenses', id)
}
