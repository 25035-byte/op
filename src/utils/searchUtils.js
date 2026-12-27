export function normalizeSearch(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

export function searchIncludes(haystack, term) {
  return normalizeSearch(haystack).includes(normalizeSearch(term))
}
