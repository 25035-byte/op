import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  detectScheduleConflicts,
  detectExamConflicts,
  detectDefenseConflicts,
  detectEventConflicts,
  rangesOverlap,
} from '../src/utils/conflictDetection.js'
import { createSeedData } from '../src/lib/seedData.js'
import { loadLocalData } from '../src/lib/localStore.js'
import { insertRecord, updateRecord, deleteRecord, fetchDataset } from '../src/lib/repository.js'
import { normalizeSearch, searchIncludes } from '../src/utils/searchUtils.js'

test('search is accent-insensitive for French text', () => {
  assert.equal(normalizeSearch('Algèbre I'), 'algebre i')
  assert.equal(searchIncludes('MAI110 – Algèbre I', 'Algebre'), true)
  assert.equal(searchIncludes('Développement des Systèmes d’Information', 'developpement'), true)
  assert.equal(searchIncludes('Algèbre', 'algebra'), false)
})

test('seed data includes editable time periods', () => {
  const seed = createSeedData()
  assert.equal(seed.periods.length, 5)
  assert.deepEqual(seed.periods.map((p) => p.code), ['P1', 'P2', 'P3', 'P4', 'P5'])
})

test('seed data contains no schedule, exam or event conflicts', () => {
  const seed = createSeedData()
  for (const entry of seed.scheduleEntries) {
    assert.deepEqual(detectScheduleConflicts(entry, seed.scheduleEntries), [], `entry ${entry.id}`)
  }
  for (const exam of seed.examinations) {
    assert.deepEqual(detectExamConflicts(exam, seed.examinations), [], `exam ${exam.id}`)
  }
  for (const defense of seed.defenses) {
    assert.deepEqual(detectDefenseConflicts(defense, seed.defenses, seed.events), [], `defense ${defense.id}`)
  }
})

test('detects teacher, classroom and group double-booking', () => {
  const existing = [{ id: 'a', teacherId: 't1', roomId: 'r1', groupId: 'g1', day: 0, period: 0 }]
  const conflicts = detectScheduleConflicts({ id: 'b', teacherId: 't1', roomId: 'r1', groupId: 'g1', day: 0, period: 0 }, existing)
  assert.deepEqual(conflicts.map((c) => c.type).sort(), ['group', 'room', 'teacher'])
})

test('editing an existing entry does not conflict with itself', () => {
  const existing = [{ id: 'a', teacherId: 't1', roomId: 'r1', groupId: 'g1', day: 0, period: 0 }]
  assert.deepEqual(detectScheduleConflicts({ ...existing[0], notes: 'modifié' }, existing), [])
})

test('different periods on the same day are allowed', () => {
  const existing = [{ id: 'a', teacherId: 't1', roomId: 'r1', groupId: 'g1', day: 0, period: 0 }]
  assert.deepEqual(detectScheduleConflicts({ id: 'b', teacherId: 't1', roomId: 'r1', groupId: 'g1', day: 0, period: 1 }, existing), [])
})

test('detects overlapping examinations and events', () => {
  const exams = [{ id: 'e1', examDate: '2026-12-30', period: 1, roomId: 'r1', groupId: 'g1', supervisorId: 't1', title: 'Partiel' }]
  assert.equal(detectExamConflicts({ id: 'e2', examDate: '2026-12-30', period: 1, roomId: 'r1', groupId: 'g2', supervisorId: 't2' }, exams).length, 1)
  assert.equal(detectExamConflicts({ id: 'e2', examDate: '2026-12-30', period: 2, roomId: 'r1', groupId: 'g1', supervisorId: 't2' }, exams).length, 0)
  const events = [{ id: 'ev1', eventDate: '2026-12-30', startTime: '10:00', endTime: '12:00', roomId: 'r2', title: 'Conférence' }]
  assert.equal(detectEventConflicts({ id: 'ev2', eventDate: '2026-12-30', startTime: '11:00', endTime: '13:00', roomId: 'r2' }, events).length, 1)
  assert.equal(rangesOverlap('09:00', '10:00', '10:00', '11:00'), false)
})

test('local repository persists CRUD operations', async () => {
  const store = new Map()
  globalThis.localStorage = {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  }
  const seed = loadLocalData()
  const before = seed.teachers.length
  const created = await insertRecord('teachers', { firstName: 'Test', lastName: 'Enseignant', specialtyCode: 'DSI' })
  assert.equal((await fetchDataset()).teachers.length, before + 1)
  await updateRecord('teachers', created.id, { lastName: 'Modifié' })
  assert.equal((await fetchDataset()).teachers.find((t) => t.id === created.id).lastName, 'Modifié')
  await deleteRecord('teachers', created.id)
  assert.equal((await fetchDataset()).teachers.length, before)
})
