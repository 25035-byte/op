import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, m } from 'framer-motion'
import { X } from 'lucide-react'
import { IconButton } from './Button'

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
const stack = []

/** Isole l’arrière-plan : ni clic, ni défilement, ni focus derrière une fenêtre ouverte. */
function lockBackground() {
  const root = document.getElementById('root')
  const locked = stack.length > 0
  if (root) root.inert = locked
  document.documentElement.style.overflow = locked ? 'hidden' : ''
}

const PANELS = {
  // Bottom sheet sur téléphone, fenêtre centrée dès 640 px.
  sheet: {
    wrap: 'items-end justify-center sm:items-center sm:p-6',
    panel: 'w-full max-h-[calc(var(--vvh)*.9)] rounded-t-2xl sm:max-h-[calc(var(--vvh)-3rem)] sm:rounded-2xl',
    from: { y: 40, opacity: 0 }, to: { y: 0, opacity: 1 },
  },
  // Plein écran sur téléphone, pour les formulaires longs.
  full: {
    wrap: 'items-start justify-center sm:items-center sm:p-6',
    panel: 'h-[var(--vvh)] w-full sm:h-auto sm:max-h-[calc(var(--vvh)-3rem)] sm:rounded-2xl',
    from: { y: 24, opacity: 0 }, to: { y: 0, opacity: 1 },
  },
  drawer: {
    wrap: 'items-stretch justify-start',
    panel: 'h-full w-[19rem] max-w-[86vw]',
    from: { x: '-100%' }, to: { x: 0 },
  },
}

function Dialog({ onClose, title, subtitle, children, footer, width, layout, role }) {
  const panelRef = useRef(null)
  const wrapRef = useRef(null)
  const closeRef = useRef(onClose)
  const titleId = useId()
  const style = PANELS[layout]

  useEffect(() => { closeRef.current = onClose })

  useEffect(() => {
    const panel = panelRef.current
    const previous = document.activeElement
    const token = {}
    stack.push(token)
    lockBackground()
    ;(panel.querySelector('[data-autofocus]') ?? panel).focus({ preventScroll: true })

    const onKeyDown = (event) => {
      if (stack[stack.length - 1] !== token) return
      if (event.key === 'Escape' && !event.defaultPrevented) {
        event.preventDefault()
        closeRef.current()
        return
      }
      if (event.key !== 'Tab') return
      const items = [...panel.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null)
      if (!items.length) { event.preventDefault(); return }
      const first = items[0]
      const last = items[items.length - 1]
      const inside = panel.contains(document.activeElement)
      if (event.shiftKey && (!inside || document.activeElement === first || document.activeElement === panel)) {
        event.preventDefault(); last.focus()
      } else if (!event.shiftKey && (!inside || document.activeElement === last)) {
        event.preventDefault(); first.focus()
      }
    }

    // Suit la zone réellement visible pour que le clavier virtuel ne masque ni champ ni bouton.
    const viewport = window.visualViewport
    const fit = () => {
      wrapRef.current?.style.setProperty('--vvh', `${viewport?.height ?? window.innerHeight}px`)
      wrapRef.current?.style.setProperty('--vvt', `${viewport?.offsetTop ?? 0}px`)
    }
    fit()
    viewport?.addEventListener('resize', fit)
    viewport?.addEventListener('scroll', fit)
    document.addEventListener('keydown', onKeyDown)

    return () => {
      viewport?.removeEventListener('resize', fit)
      viewport?.removeEventListener('scroll', fit)
      document.removeEventListener('keydown', onKeyDown)
      stack.splice(stack.indexOf(token), 1)
      lockBackground()
      if (previous?.isConnected) previous.focus({ preventScroll: true })
    }
  }, [])

  return (
    <div ref={wrapRef} style={{ '--vvh': '100dvh', top: 'var(--vvt, 0px)', height: 'var(--vvh)' }} className={`fixed inset-x-0 z-50 flex ${style.wrap}`}>
      <m.div className="fixed inset-0 bg-slate-950/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => closeRef.current()} aria-hidden="true" />
      <m.div
        ref={panelRef} role={role} aria-modal="true" aria-labelledby={titleId} tabIndex={-1}
        initial={style.from} animate={style.to} exit={style.from}
        className={`relative flex flex-col bg-surface text-ink shadow-dialog outline-none dark:border dark:border-line ${style.panel} ${layout === 'drawer' ? '' : width}`}
      >
        {layout === 'sheet' && <span className="mx-auto mt-2 h-1 w-9 shrink-0 rounded-full bg-line sm:hidden" aria-hidden="true" />}
        <header className={`flex shrink-0 items-start justify-between gap-3 px-4 pb-3 sm:px-6 sm:pt-5 ${layout === 'sheet' ? 'pt-2' : 'pt-[max(.75rem,env(safe-area-inset-top))]'} ${layout === 'full' ? 'border-b border-line sm:border-0' : ''}`}>
          <div className="min-w-0 pt-2 lg:pt-1">
            <h2 id={titleId} className="break-words text-lg font-semibold leading-snug">{title}</h2>
            {subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
          </div>
          <IconButton label="Fermer" icon={X} tipSide="end" className="-mr-2" onClick={() => closeRef.current()} />
        </header>
        <div className={`thin-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 sm:px-6 ${layout === 'full' ? 'pt-4 sm:pt-1' : 'pt-1'} ${footer ? 'pb-5' : 'pb-[max(1.5rem,env(safe-area-inset-bottom))]'}`}>
          {children}
        </div>
        {footer && (
          <footer className="flex shrink-0 gap-3 border-t border-line px-4 pb-[max(.75rem,env(safe-area-inset-bottom))] pt-3 sm:justify-end sm:px-6 sm:pb-4 [&>*]:flex-1 sm:[&>*]:flex-none">
            {footer}
          </footer>
        )}
      </m.div>
    </div>
  )
}

export default function Modal({ open, width = 'sm:max-w-lg', layout = 'sheet', role = 'dialog', ...props }) {
  return createPortal(
    <AnimatePresence>{open && <Dialog key="dialog" width={width} layout={layout} role={role} {...props} />}</AnimatePresence>,
    document.body,
  )
}
