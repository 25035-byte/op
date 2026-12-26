import React, { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useData } from '../../context/DataContext'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import Field from '../ui/Field'

const periodSchema = z.object({
  code: z.string().min(1, 'Le code est requis.'),
  start: z.string().min(4, 'L’heure de début est requise.'),
  end: z.string().min(4, 'L’heure de fin est requise.'),
})

const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/
const refineTimes = (values) => timePattern.test(values.start) && timePattern.test(values.end) && values.start < values.end

export default function PeriodForm({ open, onClose, period = null }) {
  const { data, saveEntity } = useData()
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(periodSchema),
    defaultValues: { code: '', start: '08:30', end: '09:45' },
  })

  useEffect(() => {
    if (!open) return
    reset(period ? { code: period.code ?? '', start: period.start ?? '', end: period.end ?? '' } : { code: '', start: '08:30', end: '09:45' })
  }, [open, period, reset])

  const onSubmit = async (values) => {
    if (!refineTimes(values)) {
      setError('end', { message: 'Vérifiez les heures (début < fin, format HH:MM).' })
      return
    }
    const nextId = period ? Number(period.id) : Math.max(-1, ...(data?.periods ?? []).map((p) => Number(p.id))) + 1
    const payload = {
      ...values,
      id: nextId,
      code: values.code.trim().toUpperCase(),
      label: `${values.start}–${values.end}`,
      order: nextId + 1,
    }
    const result = await saveEntity('periods', payload, `${payload.code} · ${payload.label}`)
    if (result?.ok) onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={period ? 'Modifier la plage horaire' : 'Nouvelle plage horaire'} width="max-w-md">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <Field label="Code" error={errors.code}><input className="input" placeholder="Ex. P6" {...register('code')} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Début" error={errors.start}><input className="input" type="time" {...register('start')} /></Field>
          <Field label="Fin" error={errors.end}><input className="input" type="time" {...register('end')} /></Field>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="light" onClick={onClose}>Annuler</Button>
          <Button type="submit" disabled={isSubmitting}>Enregistrer</Button>
        </div>
      </form>
    </Modal>
  )
}
