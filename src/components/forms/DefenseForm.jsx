import React, { useEffect, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertTriangle } from 'lucide-react'
import { defenseSchema } from '../../utils/validators'
import { checkDefenseConflicts } from '../../services/eventService'
import { useData } from '../../context/DataContext'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import Field from '../ui/Field'

const today = () => new Date().toISOString().slice(0, 10)
const defaults = { title: '', studentId: '', levelCode: 'L3', specialtyCode: '', defenseDate: today(), startTime: '10:00', endTime: '11:00', roomId: '', supervisorId: '', jury: '' }

export default function DefenseForm({ open, onClose, defense = null }) {
  const { data, saveDefense } = useData()
  const { register, handleSubmit, reset, watch, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(defenseSchema),
    defaultValues: defaults,
  })

  useEffect(() => {
    if (!open) return
    reset(defense ? {
      title: defense.title ?? '',
      studentId: defense.studentId ?? '',
      levelCode: defense.levelCode ?? 'L3',
      specialtyCode: defense.specialtyCode ?? '',
      defenseDate: defense.defenseDate ?? today(),
      startTime: defense.startTime ?? '10:00',
      endTime: defense.endTime ?? '11:00',
      roomId: defense.roomId ?? '',
      supervisorId: defense.supervisorId ?? '',
      jury: (defense.jury ?? []).join(', '),
    } : defaults)
  }, [open, defense, reset])

  const values = watch()
  const conflicts = useMemo(() => {
    if (!open || !data || !values.defenseDate) return []
    return checkDefenseConflicts({ ...values, id: defense?.id }, data)
  }, [open, data, values, defense?.id])

  const onSubmit = async (form) => {
    const result = await saveDefense({
      ...form,
      id: defense?.id,
      jury: form.jury ? form.jury.split(',').map((s) => s.trim()).filter(Boolean) : [],
    }, form.title)
    if (result?.ok) onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={defense ? 'Modifier la soutenance' : 'Planifier une soutenance'} width="max-w-2xl">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Titre du projet / mémoire" error={errors.title} className="sm:col-span-2"><input className="input" {...register('title')} /></Field>
          <Field label="Étudiant">
            <select className="input" {...register('studentId')}>
              <option value="">Non précisé</option>
              {(data?.students ?? []).map((s) => <option key={s.id} value={s.id}>{s.firstName} {s.lastName} ({s.studentNumber})</option>)}
            </select>
          </Field>
          <Field label="Encadrant" error={errors.supervisorId}>
            <select className="input" {...register('supervisorId')}>
              <option value="">Sélectionner</option>
              {(data?.teachers ?? []).map((t) => <option key={t.id} value={t.id}>{t.firstName} {t.lastName}</option>)}
            </select>
          </Field>
          <Field label="Niveau"><select className="input" {...register('levelCode')}>{(data?.levels ?? []).map((l) => <option key={l.id} value={l.code}>{l.code}</option>)}</select></Field>
          <Field label="Filière" error={errors.specialtyCode}><select className="input" {...register('specialtyCode')}><option value="">Sélectionner</option>{(data?.specialties ?? []).map((s) => <option key={s.id} value={s.code}>{s.code}</option>)}</select></Field>
          <Field label="Date" error={errors.defenseDate}><input className="input" type="date" {...register('defenseDate')} /></Field>
          <Field label="Salle" error={errors.roomId}>
            <select className="input" {...register('roomId')}>
              <option value="">Sélectionner</option>
              {(data?.rooms ?? []).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </Field>
          <Field label="Heure de début" error={errors.startTime}><input className="input" type="time" {...register('startTime')} /></Field>
          <Field label="Heure de fin" error={errors.endTime}><input className="input" type="time" {...register('endTime')} /></Field>
          <Field label="Jury (séparé par des virgules)" className="sm:col-span-2"><input className="input" {...register('jury')} /></Field>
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
