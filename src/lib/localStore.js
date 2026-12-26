import { createSeedData } from './seedData'

const STORAGE_KEY = 'supnum-chrono:data:v1'

export function loadLocalData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && parsed.version === 1) return { ...createSeedData(), ...parsed }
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
