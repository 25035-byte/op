import React, { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Menu, LogOut } from 'lucide-react'
import Sidebar, { NAV_ITEMS, ThemeToggle } from './Sidebar'
import BottomNav from './BottomNav'
import { useAuth } from '../../context/AuthContext'

export default function MainLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { logout } = useAuth()
  const { pathname } = useLocation()
  const current = NAV_ITEMS.find((item) => item.to === pathname)
  const title = current?.short ?? current?.label ?? 'SupNum Chrono'

  return (
    <div className="flex min-h-screen bg-canvas">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <main className="min-w-0 flex-1 pb-[64px] md:pb-0">
        <div className="flex min-h-[56px] items-center justify-between gap-2 border-b border-line bg-surface px-3 md:hidden">
          <button type="button" onClick={() => setMobileOpen(true)} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-control text-ink" aria-label="Ouvrir le menu">
            <Menu size={20} />
          </button>
          <div className="flex min-w-0 items-center gap-2">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-[8px] bg-primary text-[11px] font-extrabold text-white">SN</span>
            <strong className="truncate text-[13px] font-extrabold text-navy">{title}</strong>
          </div>
          <div className="flex shrink-0 items-center gap-0.5">
            <ThemeToggle />
            <button type="button" onClick={logout} className="inline-flex h-11 w-11 items-center justify-center rounded-control text-muted" aria-label="Déconnexion">
              <LogOut size={17} />
            </button>
          </div>
        </div>
        <Outlet />
      </main>
      <BottomNav />
    </div>
  )
}
