import { useMemo } from 'react'
import { PERIODS } from '../constants/academic'
import { useData } from '../context/DataContext'

export function usePeriods() {
  const { data } = useData()
  return useMemo(() => {
    const source = data?.periods?.length ? data.periods : PERIODS
    return [...source]
      .sort((a, b) => Number(a.id) - Number(b.id))
      .map((p) => ({ ...p, id: Number(p.id), label: p.label || `${p.start}–${p.end}` }))
  }, [data?.periods])
}
