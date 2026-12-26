import { addDays } from 'date-fns'
import { toISODate, weekNumberOf, weekRangeLabel, weekStartOf } from '../utils/dates'

export const DAYS = [
  { id: 0, label: 'Lundi', short: 'Lun' },
  { id: 1, label: 'Mardi', short: 'Mar' },
  { id: 2, label: 'Mercredi', short: 'Mer' },
  { id: 3, label: 'Jeudi', short: 'Jeu' },
  { id: 4, label: 'Vendredi', short: 'Ven' },
  { id: 5, label: 'Samedi', short: 'Sam' },
]

export const PERIODS = [
  { id: 0, code: 'P1', start: '08:30', end: '09:45', label: '08:30–09:45' },
  { id: 1, code: 'P2', start: '09:55', end: '11:20', label: '09:55–11:20' },
  { id: 2, code: 'P3', start: '11:30', end: '13:00', label: '11:30–13:00' },
  { id: 3, code: 'P4', start: '15:00', end: '16:30', label: '15:00–16:30' },
  { id: 4, code: 'P5', start: '17:00', end: '18:30', label: '17:00–18:30' },
]

export const LEVELS = [
  { code: 'L1', name: 'Licence 1', order: 1 },
  { code: 'L2', name: 'Licence 2', order: 2 },
  { code: 'L3', name: 'Licence 3', order: 3 },
  { code: 'M1', name: 'Master 1', order: 4 },
  { code: 'M2', name: 'Master 2', order: 5 },
]

export const SPECIALTIES = [
  { code: 'DSI', name: 'Développement des Systèmes d’Information' },
  { code: 'IDS', name: 'Ingénierie des Données & Statistiques' },
  { code: 'DWM', name: 'Développement Web & Mobile' },
  { code: 'RSS', name: 'Réseaux & Sécurité des Systèmes' },
  { code: 'ISCA', name: 'Informatique & Systèmes de Communication' },
  { code: 'IoT', name: 'Internet des Objets' },
]

/** Semestres de la licence (S1–S6) au master (S7–S10). */
export const SEMESTERS = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'S9', 'S10']

export const SESSION_TYPES = ['Cours', 'TD', 'TP']

export const ROOM_KINDS = ['Salle', 'Amphi', 'Laboratoire']

export const ROLES = {
  ADMIN: 'administrateur',
  SCOLARITE: 'responsable_scolarite',
  TEACHER: 'enseignant',
}

export const ROLE_LABELS = {
  [ROLES.ADMIN]: 'Administrateur',
  [ROLES.SCOLARITE]: 'Responsable de scolarité',
  [ROLES.TEACHER]: 'Enseignant',
}

export const EXAM_TYPES = ['Partiel', 'Final', 'Rattrapage']

export const EVENT_CATEGORIES = ['Soutenance', 'Conférence', 'Séminaire', 'Activité académique']

export const ACADEMIC_YEAR = '2026–2027'

export const currentWeekInfo = () => {
  const monday = weekStartOf(new Date())
  const weekNumber = weekNumberOf(monday)
  return {
    weekNumber,
    label: `Semaine ${weekNumber} · ${weekRangeLabel(monday)}`,
    monday: toISODate(monday),
    saturday: toISODate(addDays(monday, 5)),
  }
}
