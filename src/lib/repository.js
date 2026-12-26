import { isSupabaseConfigured, supabase } from '../services/supabase'
import { loadLocalData, saveLocalData, resetLocalData } from './localStore'
import { ACADEMIC_YEAR, currentWeekInfo } from '../constants/academic'

export const TABLES = {
  specialties: 'specialties',
  levels: 'academic_levels',
  groups: 'groups',
  teachers: 'teachers',
  students: 'students',
  courses: 'courses',
  rooms: 'classrooms',
  scheduleEntries: 'schedule_entries',
  examinations: 'examinations',
  events: 'events',
  defenses: 'defenses',
  activityLogs: 'activity_logs',
  users: 'profiles',
}

const toSnake = (value) => value.replace(/[A-Z]/g, (m) => `_${m.toLowerCase()}`)
const toCamel = (value) => value.replace(/_([a-z])/g, (_, c) => c.toUpperCase())

const toRow = (obj) =>
  Object.fromEntries(
    Object.entries(obj)
      .filter(([, v]) => v !== undefined)
      .map(([k, v]) => [toSnake(k), v === '' ? null : v]),
  )

const fromRow = (row) =>
  Object.fromEntries(Object.entries(row).map(([k, v]) => [toCamel(k), v]))

export async function fetchDataset() {
  if (!isSupabaseConfigured) return loadLocalData()
  const keys = Object.keys(TABLES)
  const results = await Promise.all(
    keys.map((key) => supabase.from(TABLES[key]).select('*')),
  )
  const failed = results.find((r) => r.error)
  if (failed) throw new Error(failed.error.message)
  const dataset = { version: 1, academicYear: ACADEMIC_YEAR, week: currentWeekInfo() }
  keys.forEach((key, i) => {
    dataset[key] = (results[i].data ?? []).map(fromRow)
  })
  dataset.laboratories = dataset.rooms.filter((r) => r.kind === 'Laboratoire').map((r) => ({
    id: r.id,
    roomId: r.id,
    equipment: r.equipment,
  }))
  return dataset
}

export async function insertRecord(collection, payload) {
  // L’identifiant est ajouté en dernier : un `id: undefined` du formulaire ne doit pas l’écraser.
  const record = { ...payload, id: payload.id ?? crypto.randomUUID() }
  if (!isSupabaseConfigured) {
    const data = loadLocalData()
    data[collection] = [...(data[collection] ?? []), record]
    saveLocalData(data)
    return record
  }
  const { data, error } = await supabase.from(TABLES[collection]).insert(toRow(record)).select().single()
  if (error) throw new Error(error.message)
  return fromRow(data)
}

export async function updateRecord(collection, id, payload) {
  if (!isSupabaseConfigured) {
    const data = loadLocalData()
    data[collection] = (data[collection] ?? []).map((row) =>
      row.id === id ? { ...row, ...payload, id } : row,
    )
    saveLocalData(data)
    return data[collection].find((row) => row.id === id)
  }
  const { data, error } = await supabase
    .from(TABLES[collection])
    .update(toRow(payload))
    .eq('id', id)
    .select()
    .single()
  if (error) throw new Error(error.message)
  return fromRow(data)
}

export async function deleteRecord(collection, id) {
  if (!isSupabaseConfigured) {
    const data = loadLocalData()
    data[collection] = (data[collection] ?? []).filter((row) => row.id !== id)
    saveLocalData(data)
    return true
  }
  const { error } = await supabase.from(TABLES[collection]).delete().eq('id', id)
  if (error) throw new Error(error.message)
  return true
}

export function resetDemoData() {
  return resetLocalData()
}
