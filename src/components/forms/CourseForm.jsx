import React, { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { courseSchema } from '../../utils/validators'
import { SESSION_TYPES } from '../../constants/academic'
import { useData } from '../../context/DataContext'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import Field from '../ui/Field'

const defaults = { code: '', name: '', credits: 2, levelCode: 'L1', specialtyCode: '', teacherId: '', sessionType: 'Cours' }

export default function CourseForm({ open, onClose, course = null }) {
  const { data, saveEntity } = useData()
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(courseSchema),
    defaultValues: defaults,
  })

  useEffect(() => {
    if (!open) return
    reset(course ? {
      code: course.code ?? '',
      name: course.name ?? '',
      credits: course.credits ?? 2,
      levelCode: course.levelCode ?? 'L1',
      specialtyCode: course.specialtyCode ?? '',
      teacherId: course.teacherId ?? '',
      sessionType: course.sessionType ?? 'Cours',
    } : defaults)
  }, [open, course, reset])

  const onSubmit = async (values) => {
    const result = await saveEntity('courses', { ...values, id: course?.id, code: values.code.trim().toUpperCase() }, `${values.code} – ${values.name}`)
    if (result?.ok) onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={course ? 'Modifier la matière' : 'Nouvelle matière'} width="max-w-lg">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Code du cours" error={errors.code}><input className="input" placeholder="Ex. INF101" {...register('code')} /></Field>
          <Field label="Crédits" error={errors.credits}><input className="input" type="number" min="1" max="10" {...register('credits')} /></Field>
          <Field label="Intitulé" error={errors.name} className="sm:col-span-2"><input className="input" placeholder="Ex. Algorithmique" {...register('name')} /></Field>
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
          <Field label="Enseignant" error={errors.teacherId}>
            <select className="input" {...register('teacherId')}>
              <option value="">Sélectionner</option>
              {(data?.teachers ?? []).map((t) => <option key={t.id} value={t.id}>{t.firstName} {t.lastName}</option>)}
            </select>
          </Field>
          <Field label="Type de séance" error={errors.sessionType}>
            <select className="input" {...register('sessionType')}>{SESSION_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}</select>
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
