import React from 'react'
import { AlertTriangle } from 'lucide-react'
import Button from './Button'
import Modal from './Modal'

export default function ConfirmDialog({ open, title, message, onConfirm, onClose, destructive = true }) {
  return (
    <Modal open={open} onClose={onClose} title={title} width="max-w-sm">
      <div className="flex items-start gap-3 rounded-lg bg-[#fff6f7] p-3 text-[11px] text-[#7a2b3d]">
        <AlertTriangle size={18} className="mt-0.5 shrink-0 text-busy-accent" />
        <p className="leading-relaxed">{message}</p>
      </div>
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="light" type="button" onClick={onClose}>Annuler</Button>
        <Button variant={destructive ? 'danger' : 'primary'} type="button" onClick={onConfirm}>
          Confirmer
        </Button>
      </div>
    </Modal>
  )
}
