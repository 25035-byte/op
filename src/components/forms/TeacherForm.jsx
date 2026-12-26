import React, { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { teacherSchema } from '../../utils/validators'
import { useData } from '../../context/DataContext'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import Field from '../ui/Field'

const defaults = { firstName: '', lastName: '', email: '', phone: '', specialtyCode: '', maxHours: 20 }

export default function TeacherForm({ open, onClose, teacher = null }) {
  const { data, saveEntity } = useData()
  const {
    register, handleSubmit, reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(teacherSchema), defaultValues: defaults })

  useEffect(() => {
    if (!open) return
    reset(teacher ? {
      firstName: teacher.firstName ?? '',
      lastName: teacher.lastName ?? '',
      email: teacher.email ?? '',
      phone: teacher.phone ?? '',
      specialtyCode: teacher.specialtyCode ?? '',
      maxHours: teacher.maxHours ?? 20,
    } : defaults)
  }, [open, teacher, reset])

  const onSubmit = async (values) => {
    const result = await saveEntity('teachers', { ...values, id: teacher?.id, active: true }, `${values.firstName} ${values.lastName}`)
    if (result?.ok) onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={teacher ? 'Modifier l’enseignant' : 'Nouvel enseignant'} width="max-w-lg">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Prénom" error={errors.firstName}><input className="input" {...register('firstName')} /></Field>
          <Field label="Nom" error={errors.lastName}><input className="input" {...register('lastName')} /></Field>
          <Field label="Email" error={errors.email}><input className="input" type="email" {...register('email')} /></Field>
          <Field label="Téléphone"><input className="input" {...register('phone')} /></Field>
          <Field label="Spécialité" error={errors.specialtyCode}>
            <select className="input" {...register('specialtyCode')}>
              <option value="">Sélectionner</option>
              {(data?.specialties ?? []).map((s) => <option key={s.id} value={s.code}>{s.code} — {s.name}</option>)}
            </select>
          </Field>
          <Field label="Volume horaire max / semaine" error={errors.maxHours}>
            <input className="input" type="number" min="1" max="40" {...register('maxHours')} />
          </Field>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="light" onClick={onClose}>Annuler</Button>
          <Button type="submit" disabled={isSubmitting}>Enregistrer</Button>
        </div>
      </form>
    </Modal>
  )
}
