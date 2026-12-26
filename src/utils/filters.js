/**
 * Filtres liés entre eux.
 *
 * Une définition = { key, label, get(item), optionLabel(value), fixed? }.
 * L’ordre compte : les choix proposés pour un filtre ne dépendent que des filtres
 * placés avant lui, et toute modification efface les choix suivants devenus incompatibles.
 */
const passes = (item, defs, state) =>
  defs.every((def) => !state[def.key] || String(def.get(item) ?? '') === String(state[def.key]))

export const applyFilters = (items, defs, state) => items.filter((item) => passes(item, defs, state))

export function filterOptions(items, defs, key, state) {
  const index = defs.findIndex((def) => def.key === key)
  const def = defs[index]
  const upstream = defs.slice(0, index)
  const values = new Set()
  for (const item of items) {
    const value = def.get(item)
    if (value !== undefined && value !== null && value !== '' && passes(item, upstream, state)) values.add(String(value))
  }
  const options = [...values].map((value) => ({ value, label: String(def.optionLabel?.(value) ?? value) }))
  if (def.order) return options.sort((a, b) => def.order.indexOf(a.value) - def.order.indexOf(b.value))
  return options.sort((a, b) => a.label.localeCompare(b.label, 'fr', { numeric: true, sensitivity: 'base' }))
}

/** Retire les valeurs qui ne figurent plus parmi les choix possibles. */
export function reconcileFilters(items, defs, state) {
  const next = {}
  for (const def of defs) {
    const value = state[def.key]
    if (!value) continue
    if (filterOptions(items, defs, def.key, next).some((option) => option.value === String(value))) next[def.key] = value
  }
  return next
}

export const setFilter = (items, defs, state, key, value) =>
  reconcileFilters(items, defs, { ...state, [key]: value })

export const countActive = (defs, state) => defs.filter((def) => state[def.key]).length
