import React from 'react'
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, CalendarRange, BookOpen, Users, UserCheck, Building2, Clock3, FileCheck2, Presentation,
  LogOut, ShieldCheck, GraduationCap, X,
} from 'lucide-react'
import { currentWeekInfo, ROLE_LABELS } from '../../constants/academic'
import { useAuth } from '../../context/AuthContext'

export const NAV_ITEMS = [
  { to: '/', label: 'Tableau de bord', icon: LayoutDashboard, end: true },
  { to: '/emploi-du-temps', label: 'Emploi du temps', icon: CalendarRange },
  { to: '/matieres', label: 'Matières', icon: BookOpen },
  { to: '/groupes', label: 'Groupes', icon: Users },
  { to: '/enseignants', label: 'Enseignants', icon: UserCheck },
  { to: '/salles', label: 'Salles', icon: Building2 },
  { to: '/plages', label: 'Plages horaires', icon: Clock3 },
  { to: '/examens', label: 'Emploi des Examens', icon: FileCheck2 },
  { to: '/evenements', label: 'Événements & Soutenances', icon: Presentation },
]

export default function Sidebar({ mobileOpen, onClose }) {
  const { user, logout } = useAuth()
  const week = currentWeekInfo()

  return (
    <>
      {mobileOpen && <div className="fixed inset-0 z-30 bg-navy/30 md:hidden" onClick={onClose} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[208px] shrink-0 flex-col border-r border-line bg-white transition-transform duration-200 md:static md:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-[76px] items-center gap-2.5 border-b border-line px-5">
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-[9px] bg-gradient-to-br from-[#6046e8] to-[#3924aa] text-[13px] font-extrabold text-white">
            SN
          </div>
          <div className="hidden min-w-0 md:block">
            <strong className="block text-[13px] font-extrabold text-navy">SupNum Chrono</strong>
            <small className="block text-[10px] text-muted">Gestion Académique</small>
          </div>
          <button type="button" onClick={onClose} className="ml-auto rounded-md p-1 text-muted md:hidden" aria-label="Fermer le menu">
            <X size={16} />
          </button>
        </div>

        <nav className="flex-1 px-2.5 py-3.5">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              title={label}
              className={({ isActive }) =>
                `relative my-0.5 flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[12px] font-semibold transition-colors ${
                  isActive
                    ? 'bg-primary-light text-primary after:absolute after:-right-2.5 after:top-0 after:bottom-0 after:w-[3px] after:rounded-l after:bg-primary'
                    : 'text-[#566176] hover:bg-[#f5f3ff] hover:text-primary'
                }`
              }
            >
              <Icon size={15} className="shrink-0" />
              <span className="hidden truncate md:inline">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="hidden border-t border-line px-4 py-3.5 text-[10px] text-[#6f7a8c] md:block">
          <strong className="mb-1 block text-[11px] font-bold text-[#374258]">Scolarité SupNum</strong>
          <p>{week.label}</p>
          <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-canvas px-2 py-1.5 text-[9px] font-semibold text-[#59657a]">
            {user?.role === 'administrateur' ? <ShieldCheck size={12} className="text-primary" /> : <GraduationCap size={12} className="text-primary" />}
            <span className="truncate">{user ? ROLE_LABELS[user.role] : 'Session'}</span>
          </div>
          {user && (
            <div className="mt-2 flex items-center justify-between gap-2">
              <span className="truncate text-[9px]" title={user.email}>{user.fullName}</span>
              <button type="button" onClick={logout} title="Déconnexion" className="rounded p-1 text-muted hover:bg-busy-bg hover:text-busy-accent">
                <LogOut size={12} />
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  )
}
