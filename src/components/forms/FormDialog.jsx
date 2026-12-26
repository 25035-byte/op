import { createContext, useContext, useEffect, useId, useRef, useState } from 'react'
import { TriangleAlert } from 'lucide-react'
import Button from '../ui/Button'
import ConfirmDialog from '../ui/ConfirmDialog'
import Modal from '../ui/Modal'

const VisibleContext = createContext(true)

/**
 * Monte le formulaire à l’ouverture et le garde le temps de l’animation de fermeture :
 * un double-clic sur « Enregistrer » ne peut donc pas atteindre la page située derrière.
 */
export function formHost(Body) {
  return function FormHost({ open, ...props }) {
    const [state, setState] = useState({ open, mounted: open, session: 0 })
    const last = useRef(props)
    if (open) last.current = props
    // Chaque ouverture repart d’un formulaire neuf, même juste après une fermeture.
    if (open !== state.open) setState({ open, mounted: true, session: state.session + (open ? 1 : 0) })
    useEffect(() => {
      if (open) return undefined
      const timer = setTimeout(() => setState((current) => (current.open ? current : { ...current, mounted: false })), 250)
      return () => clearTimeout(timer)
    }, [open])
    if (!state.mounted) return null
    return <VisibleContext.Provider value={open}><Body key={state.session} {...last.current} /></VisibleContext.Provider>
  }
}

/** Cadre commun des formulaires : boutons fixes, anti double-clic, alerte de modifications non enregistrées. */
export default function FormDialog({ form, onSubmit, onClose, title, subtitle, submitLabel = 'Enregistrer', blocked = false, children }) {
  const visible = useContext(VisibleContext)
  const formId = useId()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const { isDirty, isSubmitting } = form.formState

  useEffect(() => {
    if (!isDirty) return undefined
    const warn = (e) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [isDirty])

  const requestClose = () => {
    if (isSubmitting) return
    if (isDirty) setConfirmOpen(true)
    else onClose()
  }

  return (
    <>
      <Modal
        open={visible} onClose={requestClose} title={title} subtitle={subtitle} layout="full" width="sm:max-w-2xl"
        footer={(
          <>
            <Button variant="secondary" onClick={requestClose} disabled={isSubmitting}>Annuler</Button>
            <Button type="submit" form={formId} loading={isSubmitting} disabled={blocked}>{submitLabel}</Button>
          </>
        )}
      >
        <form id={formId} noValidate onSubmit={form.handleSubmit(onSubmit)} className="space-y-7">{children}</form>
      </Modal>
      <ConfirmDialog
        open={confirmOpen && visible} title="Quitter sans enregistrer ?" message="Vos modifications seront perdues."
        confirmLabel="Quitter" cancelLabel="Continuer la saisie" onConfirm={onClose} onClose={() => setConfirmOpen(false)}
      />
    </>
  )
}

export function FormSection({ title, children }) {
  return (
    <fieldset>
      <legend className="section-title mb-3">{title}</legend>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  )
}

/** Conflits bloquants (rouge) et avertissements non bloquants (orange). */
export function Checks({ conflicts = [], warnings = [] }) {
  const block = (list, tone, title) => list.length > 0 && (
    <div className={`rounded-lg border p-3 ${tone}`}>
      <p className="flex items-center gap-2 font-semibold"><TriangleAlert size={17} aria-hidden="true" /> {title}</p>
      <ul className="mt-1.5 list-disc space-y-1 pl-5">
        {list.map((c, i) => <li key={i} className="break-words"><strong className="font-semibold">{c.title} :</strong> {c.message}</li>)}
      </ul>
    </div>
  )
  return (
    <div aria-live="polite" className="space-y-3">
      {block(conflicts, 'border-danger-line bg-danger-soft text-danger-ink', 'Conflit : enregistrement bloqué')}
      {block(warnings, 'border-warning-line bg-warning-soft text-warning-ink', 'À vérifier avant d’enregistrer')}
    </div>
  )
}
