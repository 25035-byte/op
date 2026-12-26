export const teacherOptions = (data) => [...(data?.teachers ?? [])]
  .sort((a, b) => `${a.lastName} ${a.firstName}`.localeCompare(`${b.lastName} ${b.firstName}`, 'fr'))
  .map((t) => ({ value: t.id, label: `${t.firstName} ${t.lastName}` }))
export const roomOptions = (data) => (data?.rooms ?? []).map((r) => ({ value: r.id, label: `${r.name} (${r.capacity} places)` }))
export const courseOptions = (courses) => courses.map((c) => ({ value: c.id, label: `${c.code} – ${c.name}` }))
export const groupOptions = (groups) => groups.map((g) => ({ value: g.id, label: g.size ? `${g.name} (${g.size} ét.)` : g.name }))
export const levelOptions = (data) => [...(data?.levels ?? [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)).map((l) => ({ value: l.code, label: `${l.code} – ${l.name}` }))
export const specialtyOptions = (data) => (data?.specialties ?? []).map((s) => ({ value: s.code, label: `${s.code} – ${s.name}` }))
export const plainOptions = (values) => values.map((v) => ({ value: v, label: v }))

/** Restreint au niveau et à la filière, sans jamais masquer la valeur déjà enregistrée. */
export const matchingAcademic = (list, { levelCode, specialtyCode }, selectedId) =>
  list.filter((row) => row.id === selectedId || ((!levelCode || row.levelCode === levelCode) && (!specialtyCode || row.specialtyCode === specialtyCode)))
