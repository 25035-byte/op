import { createContext, useCallback, useContext, useEffect, useState } from 'react'

const KEY = 'supnum-chrono:theme'
const ThemeContext = createContext(null)

const stored = () => {
  try {
    const value = localStorage.getItem(KEY)
    return value === 'dark' || value === 'light' ? value : null
  } catch {
    return null
  }
}
const system = () => (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => stored() ?? system())

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.content = theme === 'dark' ? '#151B2B' : '#FFFFFF'
  }, [theme])

  // Tant que l’utilisateur n’a pas choisi, on suit le réglage de l’appareil.
  useEffect(() => {
    const mql = window.matchMedia('(prefers-color-scheme: dark)')
    const follow = () => { if (!stored()) setTheme(system()) }
    mql.addEventListener('change', follow)
    return () => mql.removeEventListener('change', follow)
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme((current) => {
      const next = current === 'dark' ? 'light' : 'dark'
      try { localStorage.setItem(KEY, next) } catch { /* stockage indisponible */ }
      return next
    })
  }, [])

  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>
}

export const useTheme = () => useContext(ThemeContext)
