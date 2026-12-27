import React, { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, CalendarRange, BookOpen, Users, UserCheck, Building2, Clock3,
  FileCheck2, Presentation, LogOut, ShieldCheck, GraduationCap, X, PanelLeftClose, PanelLeftOpen,
  Sun, Moon,
} from 'lucide-react'
import { currentWeekInfo, ROLE_LABELS } from '../../constants/academic'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'

export const NAV_ITEMS = [
  { to: '/', label: 'Tableau de bord', short: 'Accueil', icon: LayoutDashboard, end: true },
  { to: '/emploi-du-temps', label: 'Emploi du temps', short: 'Planning', icon: CalendarRange },
  { to: '/matieres', label: 'Matières', icon: BookOpen },
  { to: '/groupes', label: 'Groupes', icon: Users },
  { to: '/enseignants', label: 'Enseignants', icon: UserCheck },
  { to: '/salles', label: 'Salles', icon: Building2 },
  { to: '/plages', label: 'Plages horaires', icon: Clock3 },
  { to: '/examens', label: 'Emploi des Examens', short: 'Examens', icon: FileCheck2 },
  { to: '/evenements', label: 'Événements & Soutenances', short: 'Événements', icon: Presentation },
]

const SIDEBAR_KEY = 'supnum-chrono:sidebar-collapsed'

export function ThemeToggle({ className = '' }) {
  const { theme, toggleTheme } = useTheme()
  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={theme === 'dark' ? 'Activer le mode clair' : 'Activer le mode sombre'}
      aria-label={theme === 'dark' ? 'Activer le mode clair' : 'Activer le mode sombre'}
      className={`inline-flex h-11 w-11 items-center justify-center rounded-control text-muted transition hover:bg-primary-light hover:text-primary ${className}`}
    >
      {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
    </button>
  )
}

export default function Sidebar({ mobileOpen, onClose }) {
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const week = currentWeekInfo()
  const [collapsed, setCollapsed] = useState(() => {
    try { return localStorage.getItem(SIDEBAR_KEY) === '1' } catch { return false }
  })

  useEffect(() => {
    try { localStorage.setItem(SIDEBAR_KEY, collapsed ? '1' : '0') } catch { /* ignore */ }
  }, [collapsed])

  const navContent = (isMobile) => (
    <>
      <div className={`flex h-[76px] shrink-0 items-center gap-2.5 border-b border-line px-4 ${collapsed ? 'md:justify-center md:px-2' : ''}`}>
        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-[9px] bg-primary text-[13px] font-extrabold text-white">
          SN
        </div>
        <strong className={`min-w-0 truncate text-[13px] font-extrabold text-navy ${collapsed ? 'md:hidden' : ''}`}>SupNum Chrono</strong>
        {isMobile ? (
          <button type="button" onClick={onClose} className="ml-auto inline-flex h-11 w-11 items-center justify-center rounded-control text-muted md:hidden" aria-label="Fermer le menu">
            <X size={18} />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            title={collapsed ? 'Déplier le menu' : 'Replier le menu'}
            aria-label={collapsed ? 'Déplier le menu' : 'Replier le menu'}
            className="ml-auto hidden h-9 w-9 items-center justify-center rounded-control text-muted hover:bg-primary-light hover:text-primary md:inline-flex"
          >
            {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-2.5 py-3.5" aria-label="Navigation principale">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onClose}
            title={label}
            className={({ isActive }) =>
              `relative my-0.5 flex min-h-[44px] items-center gap-2.5 rounded-control px-3 py-2 text-[12px] font-semibold transition-colors ${
                isActive
                  ? 'bg-primary-light text-primary after:absolute after:-right-2.5 after:top-1 after:bottom-1 after:w-[3px] after:rounded-l after:bg-primary'
                  : 'text-muted hover:bg-primary-light hover:text-primary'
              } ${collapsed ? 'md:justify-center md:px-2' : ''}`
            }
          >
            <Icon size={17} className="shrink-0" />
            <span className={`truncate ${collapsed ? 'md:hidden' : ''}`}>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className={`hidden border-t border-line px-3 py-3 text-[10px] text-muted md:block ${collapsed ? 'px-1' : ''}`}>
        <button
          type="button"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Mode clair' : 'Mode sombre'}
          aria-label={theme === 'dark' ? 'Activer le mode clair' : 'Activer le mode sombre'}
          className={`mb-2 flex min-h-[44px] w-full items-center gap-2 rounded-control px-2 text-[11px] font-semibold hover:bg-primary-light hover:text-primary ${collapsed ? 'justify-center' : ''}`}
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          {!collapsed && <span>{theme === 'dark' ? 'Mode clair' : 'Mode sombre'}</span>}
        </button>
        {!collapsed && (
          <>
            <strong className="mb-1 block text-[11px] font-bold text-ink">Scolarité SupNum</strong>
            <p>{week.label}</p>
            <div className="mt-3 flex items-center gap-1.5 rounded-control bg-canvas px-2 py-1.5 text-[9px] font-semibold text-muted">
              {user?.role === 'administrateur' ? <ShieldCheck size={12} className="text-primary" /> : <GraduationCap size={12} className="text-primary" />}
              <span className="truncate">{user ? ROLE_LABELS[user.role] : 'Session'}</span>
            </div>
            {user && (
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="truncate text-[9px]" title={user.email}>{user.fullName}</span>
                <button type="button" onClick={logout} title="Déconnexion" aria-label="Déconnexion" className="inline-flex h-11 w-11 items-center justify-center rounded-control text-muted hover:bg-busy-bg hover:text-busy-accent">
                  <LogOut size={14} />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </>
  )

  return (
    <>
      {mobileOpen && <div className="fixed inset-0 z-30 bg-navy/40 md:hidden" onClick={onClose} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex shrink-0 flex-col border-r border-line bg-surface transition-all duration-200 md:static md:translate-x-0 ${collapsed ? 'md:w-[68px]' : 'md:w-[208px]'} w-[260px] ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        {navContent(true)}
      </aside>
    </>
  )
}
