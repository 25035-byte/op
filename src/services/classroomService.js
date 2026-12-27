import { insertRecord, updateRecord, deleteRecord } from '../lib/repository'
import { getEntriesForDayPeriod } from './scheduleService'
import { searchIncludes } from '../utils/searchUtils'

export const getRoomById = (rooms, id) => rooms.find((r) => r.id === id)

export const getRoomName = (rooms, id) => getRoomById(rooms, id)?.name ?? 'Salle'

export const getRoomOccupancy = (entries, roomId, day, period) =>
  getEntriesForDayPeriod(entries, day, period).find((e) => e.roomId === roomId) ?? null

export const getRoomStatus = (room, entries, day, period) => {
  const booking = getRoomOccupancy(entries, room.id, day, period)
  return booking
    ? { status: 'occupée', booking }
    : { status: 'libre', booking: null }
}

export const getAvailableRooms = (rooms, entries, day, period, kind) =>
  rooms.filter((room) => {
    if (kind && room.kind !== kind) return false
    return !getRoomOccupancy(entries, room.id, day, period)
  })

export const searchRooms = (rooms, term, kind) => {
  const q = term.trim()
  return rooms.filter((room) => {
    if (kind && room.kind !== kind) return false
    if (!q) return true
    return searchIncludes(`${room.code} ${room.name} ${room.kind} ${room.building ?? ''}`, q)
  })
}

export async function saveRoom(payload) {
  return payload.id
    ? updateRecord('rooms', payload.id, payload)
    : insertRecord('rooms', payload)
}

export async function removeRoom(id) {
  return deleteRecord('rooms', id)
}
