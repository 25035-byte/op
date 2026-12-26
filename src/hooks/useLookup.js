import { useMemo } from 'react'
import { useData } from '../context/DataContext'

export function useLookup() {
  const { data } = useData()
  return useMemo(() => {
    const byId = (list, id) => list.find((item) => item.id === id) ?? null
    return {
      course: (id) => byId(data?.courses ?? [], id),
      group: (id) => byId(data?.groups ?? [], id),
      student: (id) => byId(data?.students ?? [], id),
      room: (id) => byId(data?.rooms ?? [], id),
      teacher: (id) => byId(data?.teachers ?? [], id),
      teacherName: (id) => {
        const t = byId(data?.teachers ?? [], id)
        return t ? `${t.firstName} ${t.lastName}` : 'Non assigné'
      },
      level: (code) => (data?.levels ?? []).find((l) => l.code === code) ?? null,
      specialty: (code) => (data?.specialties ?? []).find((s) => s.code === code) ?? null,
      courseLabel: (id) => {
        const c = byId(data?.courses ?? [], id)
        return c ? `${c.code} – ${c.name}` : ''
      },
    }
  }, [data])
}
