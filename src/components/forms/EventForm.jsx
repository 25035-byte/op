import React, { useEffect, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertTriangle } from 'lucide-react'
import { eventSchema } from '../../utils/validators'
import { checkEventConflicts } from '../../services/eventService'
import { EVENT_CATEGORIES } from '../../constants/academic'
import { useData } from '../../context/DataContext'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import Field from '../ui/Field'

const today = () => new Date().toISOString().slice(0, 10)
const defaults = { title: '', description: '', category: 'Soutenance', eventDate: today(), startTime: '09:00', endTime: '11:00', location: '', roomId: '', organizerId: '', participants: '' }

export default function EventForm({ open, onClose, event = null }) {
  const { data, saveEvent } = useData()
  const { register, handleSubmit, reset, watch, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(eventSchema),
    defaultValues: defaults,
  })

  useEffect(() => {
    if (!open) return
    reset(event ? {
      title: event.title ?? '',
      description: event.description ?? '',
      category: event.category ?? 'Soutenance',
      eventDate: event.eventDate ?? today(),
      startTime: event.startTime ?? '09:00',
      endTime: event.endTime ?? '11:00',
      location: event.location ?? '',
      roomId: event.roomId ?? '',
      organizerId: event.organizerId ?? '',
      participants: (event.participants ?? []).join(', '),
    } : defaults)
  }, [open, event, reset])

  const values = watch()
  const conflicts = useMemo(() => {
    if (!open || !data || !values.eventDate) return []
    return checkEventConflicts({ ...values, id: event?.id }, data)
  }, [open, data, values, event?.id])

  const onSubmit = async (form) => {
    const result = await saveEvent({
      ...form,
      id: event?.id,
      participants: form.participants ? form.participants.split(',').map((s) => s.trim()).filter(Boolean) : [],
    }, form.title)
    if (result?.ok) onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={event ? 'Modifier l’événement' : 'Nouvel événement'} width="max-w-2xl">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Titre" error={errors.title} className="sm:col-span-2"><input className="input" {...register('title')} /></Field>
          <Field label="Catégorie" error={errors.category}>
            <select className="input" {...register('category')}>{EVENT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}</select>
          </Field>
          <Field label="Date" error={errors.eventDate}><input className="input" type="date" {...register('eventDate')} /></Field>
          <Field label="Heure de début" error={errors.startTime}><input className="input" type="time" {...register('startTime')} /></Field>
          <Field label="Heure de fin" error={errors.endTime}><input className="input" type="time" {...register('endTime')} /></Field>
          <Field label="Salle / Lieu" error={errors.location}>
            <input
              className="input"
              list="event-rooms"
              {...register('location')}
            />
            <datalist id="event-rooms">
              {(data?.rooms ?? []).map((r) => <option key={r.id} value={r.name} />)}
            </datalist>
          </Field>
          <Field label="Salle associée (réservation)">
            <select className="input" {...register('roomId')}>
              <option value="">Aucune réservation de salle</option>
              {(data?.rooms ?? []).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </Field>
          <Field label="Organisateur">
            <select className="input" {...register('organizerId')}>
              <option value="">Aucun</option>
              {(data?.teachers ?? []).map((t) => <option key={t.id} value={t.id}>{t.firstName} {t.lastName}</option>)}
            </select>
          </Field>
          <Field label="Participants (séparés par des virgules)" className="sm:col-span-2"><input className="input" {...register('participants')} /></Field>
          <Field label="Description" className="sm:col-span-2"><textarea className="input h-20 py-2" {...register('description')} /></Field>
        </div>
        {conflicts.length > 0 && (
          <div className="rounded-lg border border-busy-accent/25 bg-busy-bg p-3 text-[10px] text-[#8e2a41]">
            <div className="flex items-center gap-1.5 font-extrabold"><AlertTriangle size={14} /> Conflit de réservation</div>
            <ul className="mt-1.5 list-disc pl-5">{conflicts.map((c, i) => <li key={i}>{c.message}</li>)}</ul>
          </div>
        )}
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="light" onClick={onClose}>Annuler</Button>
          <Button type="submit" disabled={isSubmitting || conflicts.length > 0}>Enregistrer</Button>
        </div>
      </form>
    </Modal>
  )
}
