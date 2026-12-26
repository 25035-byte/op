import { createSeedData } from './seedData'

const STORAGE_KEY = 'supnum-chrono:data:v1'

/** Les anciennes versions enregistraient les nouveaux éléments sans identifiant : on leur en attribue un. */
function repairMissingIds(data) {
  let repaired = false
  for (const [key, rows] of Object.entries(data)) {
    if (!Array.isArray(rows)) continue
    data[key] = rows.map((row) => {
      if (row?.id) return row
      repaired = true
      return { ...row, id: crypto.randomUUID() }
    })
  }
  if (repaired) saveLocalData(data)
  return data
}

export function loadLocalData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && parsed.version === 1) return repairMissingIds(parsed)
    }
  } catch {
    localStorage.removeItem(STORAGE_KEY)
  }
  const seed = createSeedData()
  saveLocalData(seed)
  return seed
}

export function saveLocalData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function resetLocalData() {
  const seed = createSeedData()
  saveLocalData(seed)
  return seed
}
