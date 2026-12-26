import React, { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Menu, LogOut } from 'lucide-react'
import Sidebar from './Sidebar'
import { useAuth } from '../../context/AuthContext'

export default function MainLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { logout } = useAuth()

  return (
    <div className="flex min-h-screen bg-canvas">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <main className="min-w-0 flex-1">
        <div className="flex items-center justify-between border-b border-line bg-white px-4 py-2 md:hidden">
          <button type="button" onClick={() => setMobileOpen(true)} className="rounded-lg p-1.5 text-navy" aria-label="Ouvrir le menu">
            <Menu size={18} />
          </button>
          <span className="text-[12px] font-extrabold text-navy">SupNum Chrono</span>
          <button type="button" onClick={logout} className="rounded-lg p-1.5 text-muted" aria-label="Déconnexion">
            <LogOut size={16} />
          </button>
        </div>
        <Outlet />
      </main>
    </div>
  )
}
