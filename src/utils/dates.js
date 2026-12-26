import { addDays, format, getISOWeek, isSameMonth, isSameYear, isValid, parseISO, startOfWeek } from 'date-fns'
import { fr } from 'date-fns/locale'

/** Date locale au format AAAA-MM-JJ (toISOString() décalerait la date selon le fuseau). */
export const toISODate = (date) => format(date, 'yyyy-MM-dd')

export const formatDate = (iso, pattern = 'dd/MM/yyyy') => {
  const date = iso ? parseISO(iso) : null
  return date && isValid(date) ? format(date, pattern, { locale: fr }) : '—'
}

/** Supabase renvoie « 09:00:00 » : on n’affiche que « 09:00 ». */
export const formatTime = (time) => String(time ?? '').slice(0, 5)

export const weekStartOf = (date) => {
  const start = startOfWeek(date, { weekStartsOn: 1 })
  // Le dimanche n’est pas travaillé : on présente la semaine qui commence le lendemain.
  return date.getDay() === 0 ? addDays(start, 7) : start
}

export function weekRangeLabel(weekStart, withYear = true) {
  const end = addDays(weekStart, 5)
  const startPattern = isSameMonth(weekStart, end) ? 'd' : isSameYear(weekStart, end) || !withYear ? 'd MMM' : 'd MMM yyyy'
  return `${format(weekStart, startPattern, { locale: fr })} – ${format(end, withYear ? 'd MMM yyyy' : 'd MMM', { locale: fr })}`
}

export const weekNumberOf = (date) => getISOWeek(date)

/** Jour de la semaine de 0 (lundi) à 6 (dimanche), comme dans les données. */
export const dayIndexOf = (date) => (date.getDay() + 6) % 7

export const minutesOf = (date) => date.getHours() * 60 + date.getMinutes()

export function formatDuration(minutes) {
  if (minutes < 1) return 'moins d’une minute'
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest ? `${hours} h ${String(rest).padStart(2, '0')}` : `${hours} h`
}
