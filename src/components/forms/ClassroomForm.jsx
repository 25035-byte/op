import React, { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { classroomSchema } from '../../utils/validators'
import { ROOM_KINDS } from '../../constants/academic'
import { useData } from '../../context/DataContext'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import Field from '../ui/Field'

const defaults = { code: '', name: '', kind: 'Salle', capacity: 30, building: '', equipment: '' }

export default function ClassroomForm({ open, onClose, room = null }) {
  const { saveEntity } = useData()
  const {
    register, handleSubmit, reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(classroomSchema), defaultValues: defaults })

  useEffect(() => {
    if (!open) return
    reset(room ? {
      code: room.code ?? '',
      name: room.name ?? '',
      kind: room.kind ?? 'Salle',
      capacity: room.capacity ?? 30,
      building: room.building ?? '',
      equipment: (room.equipment ?? []).join(', '),
    } : defaults)
  }, [open, room, reset])

  const onSubmit = async (values) => {
    const payload = {
      ...values,
      id: room?.id,
      code: values.code.trim(),
      name: values.name.trim(),
      equipment: values.equipment ? values.equipment.split(',').map((s) => s.trim()).filter(Boolean) : [],
      active: true,
    }
    const result = await saveEntity('rooms', payload, payload.name)
    if (result?.ok) onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={room ? 'Modifier la salle / labo' : 'Nouvelle salle / labo'} width="max-w-lg">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Code" error={errors.code}><input className="input" placeholder="Ex. Salle 204" {...register('code')} /></Field>
          <Field label="Nom" error={errors.name}><input className="input" placeholder="Ex. Salle 204" {...register('name')} /></Field>
          <Field label="Type" error={errors.kind}>
            <select className="input" {...register('kind')}>{ROOM_KINDS.map((k) => <option key={k} value={k}>{k}</option>)}</select>
          </Field>
          <Field label="Capacité" error={errors.capacity}><input className="input" type="number" min="1" max="500" {...register('capacity')} /></Field>
          <Field label="Bâtiment" className="sm:col-span-2"><input className="input" placeholder="Ex. Bâtiment B" {...register('building')} /></Field>
          <Field label="Équipements (séparés par des virgules)" className="sm:col-span-2"><input className="input" placeholder="Tableau, Vidéoprojecteur, 30 postes" {...register('equipment')} /></Field>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="light" onClick={onClose}>Annuler</Button>
          <Button type="submit" disabled={isSubmitting}>Enregistrer</Button>
        </div>
      </form>
    </Modal>
  )
}
