import React, { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertTriangle } from 'lucide-react'
import { DAYS, SESSION_TYPES } from '../../constants/academic'
import { usePeriods } from '../../hooks/usePeriods'
import { scheduleEntrySchema } from '../../utils/validators'
import { checkScheduleEntry } from '../../services/scheduleService'
import { useData } from '../../context/DataContext'
import { useLookup } from '../../hooks/useLookup'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import Field from '../ui/Field'

const defaultValues = {
  teacherId: '',
  courseId: '',
  groupId: '',
  roomId: '',
  day: 0,
  period: 0,
  sessionType: 'Cours',
  notes: '',
}

export default function ScheduleEntryForm({ open, onClose, entry = null, initial = {} }) {
  const { data, saveEntry } = useData()
  const lookup = useLookup()
  const periods = usePeriods()
  const [levelCode, setLevelCode] = useState('')
  const [specialtyCode, setSpecialtyCode] = useState('')

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(scheduleEntrySchema), defaultValues })

  useEffect(() => {
    if (!open) return
    if (entry) {
      const course = lookup.course(entry.courseId)
      setLevelCode(course?.levelCode ?? '')
      setSpecialtyCode(course?.specialtyCode ?? '')
      reset({
        teacherId: entry.teacherId ?? '',
        courseId: entry.courseId ?? '',
        groupId: entry.groupId ?? '',
        roomId: entry.roomId ?? '',
        day: Number(entry.day),
        period: Number(entry.period),
        sessionType: entry.sessionType ?? 'Cours',
        notes: entry.notes ?? '',
      })
    } else {
      const course = initial.courseId ? lookup.course(initial.courseId) : null
      setLevelCode(course?.levelCode ?? initial.levelCode ?? '')
      setSpecialtyCode(course?.specialtyCode ?? initial.specialtyCode ?? '')
      reset({
        ...defaultValues,
        ...initial,
        teacherId: initial.teacherId ?? course?.teacherId ?? (data?.teachers?.[0]?.id ?? ''),
        day: Number(initial.day ?? 0),
        period: Number(initial.period ?? 0),
      })
    }
  }, [open, entry, initial, reset, data?.teachers, lookup])

  const values = watch()
  const conflicts = useMemo(() => {
    if (!open || !data) return []
    if (!values.teacherId || !values.roomId || !values.groupId) return []
    return checkScheduleEntry({ ...values, id: entry?.id }, data)
  }, [open, data, values, entry?.id])

  const filteredCourses = (data?.courses ?? []).filter((c) =>
    (!levelCode || c.levelCode === levelCode) && (!specialtyCode || c.specialtyCode === specialtyCode),
  )
  const filteredGroups = (data?.groups ?? []).filter((g) =>
    (!levelCode || g.levelCode === levelCode) && (!specialtyCode || g.specialtyCode === specialtyCode),
  )
  const selectedCourse = lookup.course(values.courseId)

  const onSubmit = async (form) => {
    const payload = {
      ...form,
      id: entry?.id,
      day: Number(form.day),
      period: Number(form.period),
      academicYear: data?.academicYear ?? '2026–2027',
    }
    const label = `${selectedCourse ? `${selectedCourse.code} – ${selectedCourse.name}` : 'Séance'} · ${lookup.group(payload.groupId)?.name ?? ''}`
    const result = await saveEntry(payload, label)
    if (result?.ok) onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={entry ? 'Modifier le créneau' : 'Ajouter un créneau occupé'}
      subtitle="Toute séance est vérifiée avant enregistrement (enseignant, salle et groupe)."
      width="max-w-2xl"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Enseignant" error={errors.teacherId}>
            <select className="input" {...register('teacherId')}>
              <option value="">Sélectionner un enseignant</option>
              {(data?.teachers ?? []).map((t) => (
                <option key={t.id} value={t.id}>{t.firstName} {t.lastName}</option>
              ))}
            </select>
          </Field>

          <Field label="Niveau">
            <select
              className="input"
              value={levelCode}
              onChange={(e) => {
                setLevelCode(e.target.value)
                setValue('courseId', '')
                setValue('groupId', '')
              }}
            >
              <option value="">Tous les niveaux</option>
              {(data?.levels ?? []).map((l) => <option key={l.id} value={l.code}>{l.code} — {l.name}</option>)}
            </select>
          </Field>

          <Field label="Filière">
            <select
              className="input"
              value={specialtyCode}
              onChange={(e) => {
                setSpecialtyCode(e.target.value)
                setValue('courseId', '')
                setValue('groupId', '')
              }}
            >
              <option value="">Toutes les filières</option>
              {(data?.specialties ?? []).map((s) => <option key={s.id} value={s.code}>{s.code}</option>)}
            </select>
          </Field>

          <Field label="Code du cours">
            <input className="input bg-[#f7f9fc] font-semibold" value={selectedCourse?.code ?? ''} readOnly placeholder="Sélectionnez une matière" />
          </Field>

          <Field label="Matière" error={errors.courseId}>
            <select
              className="input"
              {...register('courseId', {
                onChange: (e) => {
                  const c = lookup.course(e.target.value)
                  if (c) {
                    setValue('teacherId', c.teacherId || values.teacherId)
                    if (!levelCode) setLevelCode(c.levelCode)
                    if (!specialtyCode) setSpecialtyCode(c.specialtyCode)
                  }
                },
              })}
            >
              <option value="">Sélectionner une matière</option>
              {filteredCourses.map((c) => (
                <option key={c.id} value={c.id}>{c.code} – {c.name}</option>
              ))}
            </select>
          </Field>

          <Field label="Groupe" error={errors.groupId}>
            <select className="input" {...register('groupId')}>
              <option value="">Sélectionner un groupe</option>
              {filteredGroups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
          </Field>

          <Field label="Jour" error={errors.day}>
            <select className="input" {...register('day')}>
              {DAYS.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
            </select>
          </Field>

          <Field label="Créneau" error={errors.period}>
            <select className="input" {...register('period')}>
              {periods.map((p) => <option key={p.id} value={p.id}>{p.code} · {p.label}</option>)}
            </select>
          </Field>

          <Field label="Salle" error={errors.roomId}>
            <select className="input" {...register('roomId')}>
              <option value="">Sélectionner une salle / labo</option>
              {(data?.rooms ?? []).map((r) => <option key={r.id} value={r.id}>{r.name} ({r.kind}, {r.capacity} pl.)</option>)}
            </select>
          </Field>

          <Field label="Type de séance" error={errors.sessionType}>
            <select className="input" {...register('sessionType')}>
              {SESSION_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </Field>
        </div>

        <Field label="Notes (facultatif)">
          <input className="input" placeholder="Précision sur la séance" {...register('notes')} />
        </Field>

        {conflicts.length > 0 && (
          <div className="rounded-lg border border-busy-accent/25 bg-busy-bg p-3 text-[10px] text-[#8e2a41]">
            <div className="flex items-center gap-1.5 font-extrabold">
              <AlertTriangle size={14} /> Conflit détecté — enregistrement bloqué
            </div>
            <ul className="mt-1.5 list-disc space-y-1 pl-5">
              {conflicts.map((c, i) => <li key={i}><strong>{c.title} :</strong> {c.message}</li>)}
            </ul>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="light" onClick={onClose}>Annuler</Button>
          <Button type="submit" disabled={isSubmitting || conflicts.length > 0}>
            {entry ? 'Enregistrer les modifications' : 'Enregistrer'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
