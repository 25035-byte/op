import React, { useEffect, useRef, useState } from 'react'
import { ChevronDown, Download } from 'lucide-react'
import Button from './Button'

export default function ExportMenu({ items = [] }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const onPointer = (event) => { if (!ref.current?.contains(event.target)) setOpen(false) }
    const onKey = (event) => { if (event.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (!items.length) return null
  return (
    <div ref={ref} className="relative">
      <Button variant="export" type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-haspopup="menu">
        <Download size={14} /> Exporter <ChevronDown size={13} />
      </Button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-30 mt-1.5 min-w-[180px] overflow-hidden rounded-control border border-line bg-surface p-1 shadow-modal">
          {items.map(({ key, label, icon: Icon, onClick }) => (
            <button
              key={key}
              type="button"
              role="menuitem"
              onClick={() => { onClick(); setOpen(false) }}
              className="flex min-h-[44px] w-full items-center gap-2 rounded-lg px-3 text-left text-[12px] font-semibold text-ink hover:bg-primary-light hover:text-primary"
            >
              {Icon && <Icon size={14} className="shrink-0" />}
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
