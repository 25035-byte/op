import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { ChevronRight, CircleEllipsis, LogOut, Menu as MenuIcon, Moon, Sun } from 'lucide-react'
import { ROLE_LABELS } from '../../constants/academic'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { IconButton } from '../ui/Button'
import Modal from '../ui/Modal'
import Logo from './Logo'
import { isActivePath, MORE_ITEMS, TAB_ITEMS, titleOf } from './navigation'
import { NavSections } from './Sidebar'

const rowClass = 'flex min-h-12 w-full items-center gap-3 rounded-lg px-3 text-left font-medium hover:bg-subtle active:bg-subtle'

function AccountActions({ onLogout }) {
  const { theme, toggleTheme } = useTheme()
  const Icon = theme === 'dark' ? Sun : Moon
  return (
    <>
      <button type="button" className={rowClass} onClick={toggleTheme}><Icon size={19} className="text-muted" aria-hidden="true" />{theme === 'dark' ? 'Mode clair' : 'Mode sombre'}</button>
      <button type="button" className={`${rowClass} text-danger-ink`} onClick={onLogout}><LogOut size={19} aria-hidden="true" />Se déconnecter</button>
    </>
  )
}

export function MobileHeader({ onLogout }) {
  const { pathname } = useLocation()
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface pt-[env(safe-area-inset-top)] lg:hidden">
      <div className="flex h-14 items-center gap-3 pl-4 pr-1.5">
        <Logo className="h-8 w-8" />
        <p className="min-w-0 flex-1 truncate text-[17px] font-semibold" aria-hidden="true">{titleOf(pathname)}</p>
        <IconButton label="Ouvrir le menu" icon={MenuIcon} size={22} aria-haspopup="dialog" tipSide="end" onClick={() => setOpen(true)} />
      </div>
      <Modal open={open} onClose={() => setOpen(false)} layout="drawer" title="SupNum Chrono" subtitle={user ? `${user.fullName} · ${ROLE_LABELS[user.role]}` : ''}>
        <nav aria-label="Toutes les sections" className="-mx-2 pt-2"><NavSections onNavigate={() => setOpen(false)} /></nav>
        <div className="-mx-2 border-t border-line pt-2"><AccountActions onLogout={onLogout} /></div>
      </Modal>
    </header>
  )
}

export function BottomNav({ onLogout }) {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const moreActive = MORE_ITEMS.some((item) => isActivePath(item, pathname))
  const tab = (active) => `flex h-[3.75rem] w-full flex-col items-center justify-center gap-1 text-xs font-medium transition-colors ${active ? 'text-primary-ink' : 'text-muted'}`
  const pill = (active) => `grid h-6 w-12 place-items-center rounded-full transition-colors ${active ? 'bg-primary-soft' : ''}`

  return (
    <>
      <nav aria-label="Navigation principale" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface pb-safe lg:hidden">
        <ul className="mx-auto grid max-w-xl grid-cols-5">
          {TAB_ITEMS.map((item) => {
            const active = isActivePath(item, pathname)
            return (
              <li key={item.to}>
                <NavLink to={item.to} end={item.end} className={tab(active)}>
                  <span className={pill(active)}><item.icon size={20} aria-hidden="true" /></span>{item.short}
                </NavLink>
              </li>
            )
          })}
          <li>
            <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)} className={tab(moreActive)}>
              <span className={pill(moreActive)}><CircleEllipsis size={20} aria-hidden="true" /></span>Plus
            </button>
          </li>
        </ul>
      </nav>
      <Modal open={open} onClose={() => setOpen(false)} title="Plus">
        <ul className="-mx-2">
          {MORE_ITEMS.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink to={to} onClick={() => setOpen(false)} className={({ isActive }) => `${rowClass} ${isActive ? 'bg-primary-soft text-primary-ink' : ''}`}>
                <Icon size={19} aria-hidden="true" /><span className="flex-1">{label}</span><ChevronRight size={17} className="text-muted" aria-hidden="true" />
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="-mx-2 mt-2 border-t border-line pt-2"><AccountActions onLogout={onLogout} /></div>
      </Modal>
    </>
  )
}
