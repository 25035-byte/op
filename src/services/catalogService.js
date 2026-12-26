import { insertRecord, updateRecord, deleteRecord } from '../lib/repository'

export async function saveCatalogEntity(collection, payload) {
  return payload.id
    ? updateRecord(collection, payload.id, payload)
    : insertRecord(collection, payload)
}

export async function removeCatalogEntity(collection, id) {
  return deleteRecord(collection, id)
}
