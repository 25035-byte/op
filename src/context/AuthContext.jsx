import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { restoreSession, signIn, signOut } from '../services/authService'
import { loadLocalData } from '../lib/localStore'
import { isSupabaseConfigured } from '../services/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [localUsers] = useState(() => loadLocalData())

  useEffect(() => {
    let active = true
    restoreSession(localUsers)
      .then((session) => { if (active) setUser(session) })
      .catch(() => { if (active) setUser(null) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [localUsers])

  const login = useCallback(async (email, password) => {
    const session = await signIn(email, password, localUsers)
    setUser(session)
    return session
  }, [localUsers])

  const logout = useCallback(async () => {
    await signOut()
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, isSupabaseConfigured }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
