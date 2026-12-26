import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

/** Lit ?nouveau=1 (actions rapides) une seule fois, puis nettoie l’adresse. */
export function useCreateParam() {
  const [params, setParams] = useSearchParams()
  const [requested] = useState(() => params.get('nouveau') === '1')
  useEffect(() => {
    if (!params.has('nouveau')) return
    setParams((current) => { const next = new URLSearchParams(current); next.delete('nouveau'); return next }, { replace: true })
  }, [params, setParams])
  return requested
}
