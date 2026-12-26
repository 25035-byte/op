import { useState } from 'react'
import Button from './Button'
import Modal from './Modal'

export default function ConfirmDialog({ open, title, message, onConfirm, onClose, destructive = true, confirmLabel = 'Supprimer', cancelLabel = 'Annuler', blocked = false }) {
  const [busy, setBusy] = useState(false)
  const confirm = async () => {
    setBusy(true)
    try { await onConfirm() } finally { setBusy(false) }
  }
  return (
    <Modal
      open={open} onClose={() => { if (!busy) onClose() }} title={title} role="alertdialog" width="sm:max-w-md"
      footer={blocked ? <Button variant="secondary" onClick={onClose} data-autofocus>Fermer</Button> : (
        <>
          <Button variant="secondary" onClick={onClose} disabled={busy} data-autofocus>{cancelLabel}</Button>
          <Button variant={destructive ? 'danger' : 'primary'} onClick={confirm} loading={busy}>{confirmLabel}</Button>
        </>
      )}
    >
      <p className="break-words leading-relaxed text-muted">{message}</p>
    </Modal>
  )
}
