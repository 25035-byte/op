import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  detectScheduleConflicts,
  detectExamConflicts,
  detectDefenseConflicts,
  detectEventConflicts,
  detectCapacityIssue,
  detectDatedOverlaps,
  rangesOverlap,
  timeToMinutes,
} from '../src/utils/conflictDetection.js'
import { createSeedData } from '../src/lib/seedData.js'
import { loadLocalData } from '../src/lib/localStore.js'
import { filterOptions, setFilter } from '../src/utils/filters.js'
import { matchesSearch } from '../src/utils/text.js'
import { buildSessions, findNextSession, searchItems } from '../src/utils/timetable.js'
import { eventSchema } from '../src/utils/validators.js'
import { checkEventConflicts } from '../src/services/eventService.js'
import { insertRecord, updateRecord, deleteRecord, fetchDataset } from '../src/lib/repository.js'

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

/* ---------- Refonte : filtres, recherche, planning ---------- */
const FILTER_DEFS = [
  { key: 'levelCode', get: (g) => g.levelCode },
  { key: 'semester', get: (g) => g.semester },
  { key: 'groupId', get: (g) => g.id },
]

test('created records always get an id, even when the form sends id: undefined', async () => {
  const created = await insertRecord('courses', { id: undefined, code: 'TST1', name: 'Test' })
  assert.ok(created.id)
  assert.equal((await fetchDataset()).courses.find((c) => c.code === 'TST1').id, created.id)
  await deleteRecord('courses', created.id)
})

test('records saved without an id by earlier versions are repaired', () => {
  const data = loadLocalData()
  localStorage.setItem('supnum-chrono:data:v1', JSON.stringify({ ...data, rooms: [...data.rooms, { code: 'X', name: 'X' }] }))
  const id = loadLocalData().rooms.at(-1).id
  assert.ok(id)
  assert.equal(loadLocalData().rooms.at(-1).id, id)
})

test('search ignores accents, case and word order', () => {
  for (const term of ['Algebre', 'algèbre', 'ALGÈBRE', 'i algebre']) assert.ok(matchesSearch('MAI110 Algèbre I', term), term)
  assert.equal(matchesSearch('Algèbre I', 'physique'), false)
  const data = createSeedData()
  const sessions = buildSessions(data)
  assert.equal(searchItems(sessions, 'algebre').length, searchItems(sessions, 'Algèbre').length)
  for (const term of ['habeb', 'INF202', 'amphi a', 'L3-RSS']) assert.ok(searchItems(sessions, term).length > 0, term)
})

test('filters are linked and come from real data (S7 and S9 included)', () => {
  const { groups } = createSeedData()
  assert.deepEqual(filterOptions(groups, FILTER_DEFS, 'semester', {}).map((o) => o.value), ['S1', 'S3', 'S5', 'S7', 'S9'])
  assert.deepEqual(filterOptions(groups, FILTER_DEFS, 'semester', { levelCode: 'M1' }).map((o) => o.value), ['S7'])
  const m2 = groups.find((g) => g.levelCode === 'M2')
  assert.deepEqual(setFilter(groups, FILTER_DEFS, { groupId: m2.id }, 'levelCode', 'L1'), { levelCode: 'L1' })
  assert.deepEqual(setFilter(groups, FILTER_DEFS, { levelCode: 'M2', groupId: m2.id }, 'groupId', ''), { levelCode: 'M2' })
})

test('sessions are sorted by day then time', () => {
  const keys = buildSessions(createSeedData()).map((s) => s.day * 10000 + timeToMinutes(s.start))
  assert.deepEqual(keys, [...keys].sort((a, b) => a - b))
})

test('next session: current, later today, then next week', () => {
  const sessions = buildSessions({ ...createSeedData(), scheduleEntries: [{ id: 'a', day: 0, period: 0 }, { id: 'b', day: 0, period: 2 }] })
  const at = (iso) => findNextSession(sessions, new Date(iso))
  assert.deepEqual([at('2026-12-28T09:00').session.id, at('2026-12-28T09:00').isCurrent, at('2026-12-28T09:00').minutes], ['a', true, 45])
  assert.deepEqual([at('2026-12-28T10:00').session.id, at('2026-12-28T10:00').minutes], ['b', 90])
  assert.deepEqual([at('2026-12-28T14:00').session.id, at('2026-12-28T14:00').offset], ['a', 7])
  assert.equal(at('2026-12-27T12:00').offset, 1)
})

test('room capacity and dated overlaps raise warnings', () => {
  const data = createSeedData()
  const group = data.groups.find((g) => g.size === 62)
  assert.equal(detectCapacityIssue({ groupId: group.id, roomId: data.rooms[0].id }, data).type, 'capacity')
  assert.equal(detectCapacityIssue({ groupId: group.id, roomId: data.rooms[5].id }, data), null)
  // Lundi P1 : la salle 201 est prise chaque semaine par une séance.
  const entry = data.scheduleEntries[0]
  const overlap = (startTime, endTime) => detectDatedOverlaps({ kind: 'exam', date: '2026-12-28', startTime, endTime, roomId: entry.roomId }, { scheduleEntries: [entry] })
  assert.equal(overlap('08:30', '10:00').length, 1)
  assert.equal(overlap('09:45', '10:30').length, 0)
})

test('an event cannot take a room already booked for a defense', () => {
  const defenses = [{ id: 'd', title: 'S', defenseDate: '2026-12-30', startTime: '10:00:00', endTime: '11:00:00', roomId: 'r' }]
  assert.equal(checkEventConflicts({ eventDate: '2026-12-30', startTime: '10:30', endTime: '12:00', roomId: 'r' }, { events: [], defenses }).length, 1)
})

test('end time must be after start time', () => {
  const base = { title: 'T', category: 'Séminaire', eventDate: '2026-12-30', startTime: '10:00', location: 'Amphi A' }
  assert.equal(eventSchema.safeParse({ ...base, endTime: '09:00' }).success, false)
  assert.equal(eventSchema.safeParse({ ...base, endTime: '11:00' }).success, true)
})
