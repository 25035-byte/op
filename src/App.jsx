import { createPortal } from 'react-dom'
import { BrowserRouter } from 'react-router-dom'
import { domAnimation, LazyMotion, MotionConfig } from 'framer-motion'
import { Toaster } from 'sonner'
import { AuthProvider, useAuth } from './context/AuthContext'
import { DataProvider } from './context/DataContext'
import { ThemeProvider, useTheme } from './context/ThemeContext'
import { useIsDesktop } from './hooks/useMediaQuery'
import AppRoutes from './routes/AppRoutes'
import Login from './pages/Login'

function Gate() {
  const { user, loading } = useAuth()
  if (loading) {
    return (
      <div role="status" className="flex min-h-dvh items-center justify-center gap-3 font-medium text-muted">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" aria-hidden="true" />
        Chargement de SupNum Chrono…
      </div>
    )
  }
  if (!user) return <Login />
  return <DataProvider><AppRoutes /></DataProvider>
}

// Rendu hors de #root : les notifications restent utilisables quand une fenêtre est ouverte.
function Notifications() {
  const { theme } = useTheme()
  const isDesktop = useIsDesktop()
  return createPortal(
    <Toaster theme={theme} position={isDesktop ? 'bottom-right' : 'top-center'} richColors closeButton toastOptions={{ closeButtonAriaLabel: 'Fermer la notification' }} containerAriaLabel="Notifications" />,
    document.body,
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <LazyMotion features={domAnimation} strict>
          <MotionConfig reducedMotion="user" transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}>
            <AuthProvider>
              <Gate />
              <Notifications />
            </AuthProvider>
          </MotionConfig>
        </LazyMotion>
      </ThemeProvider>
    </BrowserRouter>
  )
}
