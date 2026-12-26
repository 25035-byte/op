import React, { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { SEMESTERS } from '../../constants/academic'
import { useData } from '../../context/DataContext'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import Field from '../ui/Field'
import { z } from 'zod'

const groupSchema = z.object({
  code: z.string().min(1, 'Le code est requis.'),
  name: z.string().min(1, 'Le nom est requis.'),
  levelCode: z.string().min(1, 'Le niveau est requis.'),
  specialtyCode: z.string().min(1, 'La filière est requise.'),
  semester: z.string().optional().or(z.literal('')),
  size: z.coerce.number().int().min(1).max(300),
})

const defaults = { code: '', name: '', levelCode: 'L1', specialtyCode: '', semester: 'S1', size: 30 }

export default function GroupForm({ open, onClose, group = null }) {
  const { data, saveEntity } = useData()
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(groupSchema),
    defaultValues: defaults,
  })

  useEffect(() => {
    if (!open) return
    reset(group ? {
      code: group.code ?? '',
      name: group.name ?? '',
      levelCode: group.levelCode ?? 'L1',
      specialtyCode: group.specialtyCode ?? '',
      semester: group.semester ?? '',
      size: group.size ?? 30,
    } : defaults)
  }, [open, group, reset])

  const onSubmit = async (values) => {
    const result = await saveEntity('groups', { ...values, id: group?.id, code: values.code.trim().toUpperCase() }, values.name)
    if (result?.ok) onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={group ? 'Modifier le groupe' : 'Nouveau groupe'} width="max-w-lg">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Code" error={errors.code}><input className="input" placeholder="Ex. L1-DSI-G1" {...register('code')} /></Field>
          <Field label="Nom affiché" error={errors.name}><input className="input" placeholder="Ex. L1-DSI - TD G6" {...register('name')} /></Field>
          <Field label="Niveau" error={errors.levelCode}>
            <select className="input" {...register('levelCode')}>
              {(data?.levels ?? []).map((l) => <option key={l.id} value={l.code}>{l.code} — {l.name}</option>)}
            </select>
          </Field>
          <Field label="Filière" error={errors.specialtyCode}>
            <select className="input" {...register('specialtyCode')}>
              <option value="">Sélectionner</option>
              {(data?.specialties ?? []).map((s) => <option key={s.id} value={s.code}>{s.code} — {s.name}</option>)}
            </select>
          </Field>
          <Field label="Semestre">
            <select className="input" {...register('semester')}>
              <option value="">Aucun</option>
              {SEMESTERS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="Effectif" error={errors.size}><input className="input" type="number" min="1" max="300" {...register('size')} /></Field>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="light" onClick={onClose}>Annuler</Button>
          <Button type="submit" disabled={isSubmitting}>Enregistrer</Button>
        </div>
      </form>
    </Modal>
  )
}
