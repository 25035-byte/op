/** Minuscules, sans accents ni ligatures : « Algèbre » et « algebre » deviennent identiques. */
export const normalizeText = (value) =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .replace(/[’`´]/g, "'")
    .replace(/[–—]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()

/** Vrai si chaque mot recherché est présent dans le texte. */
export function matchesSearch(haystack, term) {
  const query = normalizeText(term)
  if (!query) return true
  const target = normalizeText(haystack)
  return query.split(' ').every((word) => target.includes(word))
}

export const plural = (count, singular, pluralForm = `${singular}s`) =>
  `${count} ${count > 1 ? pluralForm : singular}`
