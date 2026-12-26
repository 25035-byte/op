import { NavLink } from 'react-router-dom'
import { LogOut, Moon, PanelLeftClose, PanelLeftOpen, Sun } from 'lucide-react'
import { currentWeekInfo, ROLE_LABELS } from '../../constants/academic'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { IconButton } from '../ui/Button'
import Logo from './Logo'
import { NAV_SECTIONS } from './navigation'

export function NavSections({ collapsed = false, onNavigate }) {
  return NAV_SECTIONS.map((section) => (
    <div key={section.title} className="mb-4">
      {collapsed
        ? <div className="mx-2 mb-2 border-t border-line first:border-0" aria-hidden="true" />
        : <p className="mb-1 px-3 text-xs font-medium text-muted">{section.title}</p>}
      <ul className="space-y-0.5">
        {section.items.map(({ to, label, icon: Icon, end }) => (
          <li key={to}>
            <NavLink
              to={to} end={end} onClick={onNavigate} aria-label={collapsed ? label : undefined}
              data-tip={collapsed ? label : undefined} data-tip-side="right"
              className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 font-medium leading-snug transition-colors lg:min-h-9 ${collapsed ? 'justify-center' : ''} ${
                isActive ? 'bg-primary-soft text-primary-ink' : 'text-muted hover:bg-subtle hover:text-ink'}`}
            >
              <Icon size={18} className="shrink-0" aria-hidden="true" />
              {!collapsed && <span>{label}</span>}
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  ))
}

export default function Sidebar({ collapsed, onToggle, onLogout }) {
  const { user } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const themeLabel = theme === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre'

  return (
    <aside className={`sticky top-0 z-30 hidden h-dvh shrink-0 flex-col border-r border-line bg-surface transition-[width] duration-200 lg:flex ${collapsed ? 'w-[4.5rem]' : 'w-64'}`}>
      <div className={`flex items-center gap-3 px-4 py-4 ${collapsed ? 'justify-center' : ''}`}>
        <Logo />
        {!collapsed && (
          <div className="min-w-0 leading-tight">
            <p className="font-semibold">SupNum Chrono</p>
            <p className="text-xs text-muted">Gestion Académique</p>
          </div>
        )}
      </div>
      <nav aria-label="Navigation principale" className={`flex-1 px-3 pt-2 ${collapsed ? '' : 'thin-scroll overflow-y-auto'}`}>
        <NavSections collapsed={collapsed} />
      </nav>
      <div className="border-t border-line p-3">
        {!collapsed && (
          <div className="mb-2 px-2">
            <p className="break-words font-medium leading-snug">{user?.fullName}</p>
            <p className="text-xs text-muted">{ROLE_LABELS[user?.role] ?? 'Session'}</p>
            <p className="mt-1 text-xs text-muted">{currentWeekInfo().label}</p>
          </div>
        )}
        <div className={`flex gap-1 ${collapsed ? 'flex-col items-center' : ''}`}>
          <IconButton label={themeLabel} icon={theme === 'dark' ? Sun : Moon} tipSide="right" onClick={toggleTheme} />
          <IconButton label="Se déconnecter" icon={LogOut} tipSide="right" onClick={onLogout} />
          <IconButton label={collapsed ? 'Déplier le menu' : 'Réduire le menu'} icon={collapsed ? PanelLeftOpen : PanelLeftClose} tipSide="right" aria-expanded={!collapsed} className={collapsed ? '' : 'ml-auto'} onClick={onToggle} />
        </div>
      </div>
    </aside>
  )
}
