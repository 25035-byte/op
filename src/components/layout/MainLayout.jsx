import { Suspense, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useStoredState } from '../../hooks/useStoredState'
import ErrorBoundary from '../ui/ErrorBoundary'
import { ErrorState, PageSkeleton } from '../ui/States'
import { BottomNav, MobileHeader } from './MobileNav'
import Sidebar from './Sidebar'
import { titleOf } from './navigation'

export default function MainLayout() {
  const { logout } = useAuth()
  const { data, loading, error, retry } = useData()
  const { pathname } = useLocation()
  const [collapsed, setCollapsed] = useStoredState('sidebar-collapsed', false, 'local')

  useEffect(() => {
    document.title = `${titleOf(pathname)} — SupNum Chrono`
    window.scrollTo(0, 0)
  }, [pathname])

  let content = <Suspense fallback={<PageSkeleton />}><Outlet /></Suspense>
  if (loading) content = <PageSkeleton />
  else if (error || !data) content = <ErrorState message={error ?? 'Aucune donnée reçue.'} onRetry={retry} />

  return (
    <div className="flex min-h-dvh">
      <a href="#contenu" className="btn btn-primary fixed left-3 top-3 z-[80] -translate-y-20 focus:translate-y-0">Aller au contenu</a>
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((v) => !v)} onLogout={logout} />
      <div className="flex min-w-0 flex-1 flex-col">
        <MobileHeader onLogout={logout} />
        <main id="contenu" tabIndex={-1} className="pb-page min-w-0 flex-1 pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] outline-none">
          <ErrorBoundary key={pathname}>{content}</ErrorBoundary>
        </main>
      </div>
      <BottomNav onLogout={logout} />
    </div>
  )
}
