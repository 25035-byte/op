import { supabase, isSupabaseConfigured } from './supabase'
import { ROLES } from '../constants/academic'
import { toFrenchError } from '../utils/errors'

/**
 * Comptes de démonstration : proposés uniquement sans base Supabase, et désactivables
 * avec VITE_SHOW_DEMO_ACCOUNTS=false. Ils n’existent pas dans la base de production.
 */
export const showDemoAccounts = !isSupabaseConfigured && import.meta.env?.VITE_SHOW_DEMO_ACCOUNTS !== 'false'
export const DEMO_PASSWORD = 'supnum2026'

export const DEMO_ACCOUNTS = [
  { email: 'admin@supnum.mr', role: ROLES.ADMIN, label: 'Administrateur' },
  { email: 'scolarite@supnum.mr', role: ROLES.SCOLARITE, label: 'Responsable de scolarité' },
  { email: 'm.habeb@supnum.mr', role: ROLES.TEACHER, label: 'Enseignant · Mohamed Habeb' },
]

const SESSION_KEY = 'supnum-chrono:session:v1'

export async function signIn(email, password, dataset) {
  const normalized = email.trim().toLowerCase()
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.auth.signInWithPassword({ email: normalized, password })
    if (error) throw new Error(error.status === 400 ? 'Adresse email ou mot de passe incorrect.' : toFrenchError(error))
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .maybeSingle()
    return {
      id: data.user.id,
      email: data.user.email,
      fullName: profile?.full_name ?? data.user.email,
      role: profile?.role ?? ROLES.TEACHER,
      teacherId: profile?.teacher_id ?? null,
      mode: 'supabase',
    }
  }
  const user = (dataset.users ?? []).find(
    (u) => u.email.toLowerCase() === normalized && u.password === password,
  )
  if (!user) throw new Error('Adresse email ou mot de passe incorrect.')
  const session = {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    teacherId: user.teacherId,
    mode: 'local',
  }
  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  return session
}

export async function signOut() {
  if (isSupabaseConfigured) {
    await supabase.auth.signOut()
  }
  localStorage.removeItem(SESSION_KEY)
}

export async function restoreSession() {
  if (isSupabaseConfigured) {
    const { data } = await supabase.auth.getSession()
    if (!data.session) return null
    const user = data.session.user
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle()
    return {
      id: user.id,
      email: user.email,
      fullName: profile?.full_name ?? user.email,
      role: profile?.role ?? ROLES.TEACHER,
      teacherId: profile?.teacher_id ?? null,
      mode: 'supabase',
    }
  }
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export const canManageAcademicData = (role) =>
  role === ROLES.ADMIN || role === ROLES.SCOLARITE

export const canEditScheduleEntry = (user, entry) =>
  canManageAcademicData(user?.role) || (user?.role === ROLES.TEACHER && entry?.teacherId === user?.teacherId)
