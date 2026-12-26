import { useCallback, useState } from 'react'
import { useAuth } from '../context/AuthContext'

const read = (storage, key, fallback) => {
  try {
    const raw = storage.getItem(key)
    return raw === null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

/**
 * État conservé entre les pages, propre à chaque utilisateur.
 * `persist: 'local'` conserve aussi la valeur après fermeture du navigateur.
 */
export function useStoredState(name, fallback, persist = 'session') {
  const { user } = useAuth()
  const key = `supnum-chrono:ui:${user?.id ?? 'anonyme'}:${name}`
  const storage = persist === 'local' ? localStorage : sessionStorage
  const [value, setValue] = useState(() => read(storage, key, fallback))

  const update = useCallback((next) => {
    setValue((previous) => {
      const resolved = typeof next === 'function' ? next(previous) : next
      try {
        storage.setItem(key, JSON.stringify(resolved))
      } catch {
        // Stockage plein ou bloqué : l’interface continue de fonctionner sans mémoriser.
      }
      return resolved
    })
  }, [key, storage])

  return [value, update]
}
