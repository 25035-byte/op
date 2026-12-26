import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

/** Menu déroulant accessible (flèches, Échap, clic extérieur), positionné pour rester à l’écran. */
export default function Menu({ trigger, items, label }) {
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState(null)
  const triggerRef = useRef(null)
  const menuRef = useRef(null)
  const visible = items.filter(Boolean)

  const close = (focus = true) => {
    setOpen(false)
    setPosition(null)
    if (focus) triggerRef.current?.focus({ preventScroll: true })
  }

  useLayoutEffect(() => {
    if (!open) return
    const box = triggerRef.current.getBoundingClientRect()
    const { offsetHeight: height, offsetWidth: width } = menuRef.current
    const below = box.bottom + 6 + height <= window.innerHeight - 8
    setPosition({
      top: below ? box.bottom + 6 : Math.max(8, box.top - height - 6),
      left: Math.max(8, Math.min(box.right - width, window.innerWidth - width - 8)),
    })
    menuRef.current.querySelector('[role="menuitem"]')?.focus({ preventScroll: true })
  }, [open])

  useEffect(() => {
    if (!open) return undefined
    const outside = (e) => { if (!menuRef.current?.contains(e.target) && !triggerRef.current?.contains(e.target)) close(false) }
    const origin = triggerRef.current.getBoundingClientRect()
    const dismiss = () => close(false)
    const onScroll = () => {
      const box = triggerRef.current?.getBoundingClientRect()
      if (!box || Math.abs(box.top - origin.top) > 4 || Math.abs(box.left - origin.left) > 4) dismiss()
    }
    document.addEventListener('pointerdown', outside)
    window.addEventListener('resize', dismiss)
    window.addEventListener('scroll', onScroll, true)
    return () => {
      document.removeEventListener('pointerdown', outside)
      window.removeEventListener('resize', dismiss)
      window.removeEventListener('scroll', onScroll, true)
    }
  }, [open])

  const onKeyDown = (e) => {
    const nodes = [...menuRef.current.querySelectorAll('[role="menuitem"]')]
    const index = nodes.indexOf(document.activeElement)
    const move = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: nodes.length - 1 }[e.key]
    if (move !== undefined) { e.preventDefault(); nodes[(move + nodes.length) % nodes.length].focus() }
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close() }
    if (e.key === 'Tab') close()
  }

  return (
    <>
      {trigger({ ref: triggerRef, 'aria-haspopup': 'menu', 'aria-expanded': open, onClick: (e) => { e.stopPropagation(); if (open) close(); else setOpen(true) } })}
      {open && createPortal(
        <div
          ref={menuRef} role="menu" aria-label={label} onKeyDown={onKeyDown} tabIndex={-1}
          style={{ top: position?.top ?? 0, left: position?.left ?? 0, visibility: position ? 'visible' : 'hidden' }}
          className="fixed z-[70] min-w-52 max-w-[calc(100vw-1rem)] rounded-xl border border-line bg-surface p-1 text-ink shadow-pop"
        >
          {visible.map(({ label: text, hint, icon: Icon, onSelect, danger }) => (
            <button
              key={text} type="button" role="menuitem"
              onClick={(e) => { e.stopPropagation(); close(); onSelect() }}
              className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors focus-visible:outline-none lg:min-h-9 ${danger ? 'text-danger-ink hover:bg-danger-soft focus:bg-danger-soft' : 'hover:bg-subtle focus:bg-subtle'}`}
            >
              {Icon && <Icon size={17} className={danger ? '' : 'text-muted'} aria-hidden="true" />}
              <span><span className="block font-medium">{text}</span>{hint && <span className="block text-xs text-muted">{hint}</span>}</span>
            </button>
          ))}
        </div>, document.body)}
    </>
  )
}
