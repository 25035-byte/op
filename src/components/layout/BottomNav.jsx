import React, { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { Home, CalendarRange, FileCheck2, Presentation, MoreHorizontal, X } from 'lucide-react'
import { NAV_ITEMS } from './Sidebar'

const PRIMARY = [
  { to: '/', label: 'Accueil', icon: Home, end: true },
  { to: '/emploi-du-temps', label: 'Planning', icon: CalendarRange },
  { to: '/examens', label: 'Examens', icon: FileCheck2 },
  { to: '/evenements', label: 'Événements', icon: Presentation },
]

export default function BottomNav() {
  const [plusOpen, setPlusOpen] = useState(false)
  const location = useLocation()
  const extra = NAV_ITEMS.filter((item) => !PRIMARY.some((p) => p.to === item.to))
  const plusActive = extra.some((item) => item.to === location.pathname)

  return (
    <>
      {plusOpen && <div className="fixed inset-0 z-40 bg-navy/40 md:hidden" onClick={() => setPlusOpen(false)} />}
      <nav
        aria-label="Navigation mobile"
        className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-5 border-t border-line bg-surface/95 backdrop-blur md:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        {PRIMARY.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition ${isActive ? 'text-primary' : 'text-muted'}`
            }
          >
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
        <button
          type="button"
          onClick={() => setPlusOpen(true)}
          aria-expanded={plusOpen}
          className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition ${plusActive || plusOpen ? 'text-primary' : 'text-muted'}`}
        >
          <MoreHorizontal size={18} />
          <span>Plus</span>
        </button>
      </nav>

      {plusOpen && (
        <div className="fixed inset-x-0 bottom-0 z-50 rounded-t-2xl border-t border-line bg-surface p-4 shadow-modal md:hidden" style={{ paddingBottom: 'calc(16px + env(safe-area-inset-bottom))' }} role="dialog" aria-modal="true" aria-label="Autres sections">
          <div className="mb-3 flex items-center justify-between">
            <strong className="text-[13px] font-extrabold text-navy">Autres sections</strong>
            <button type="button" onClick={() => setPlusOpen(false)} aria-label="Fermer" className="inline-flex h-11 w-11 items-center justify-center rounded-control text-muted">
              <X size={18} />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {extra.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setPlusOpen(false)}
                className={({ isActive }) =>
                  `flex min-h-[48px] items-center gap-2 rounded-control border px-3 text-[12px] font-semibold ${isActive ? 'border-primary bg-primary-light text-primary' : 'border-line text-ink'}`
                }
              >
                <Icon size={16} className="shrink-0" />
                <span className="truncate">{label}</span>
              </NavLink>
            ))}
          </div>
        </div>
      )}
    </>
  )
}
