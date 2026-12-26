import React, { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { examSchema } from '../../utils/validators'
import { checkExamConflicts } from '../../services/examService'
import { EXAM_TYPES } from '../../constants/academic'
import { usePeriods } from '../../hooks/usePeriods'
import { useData } from '../../context/DataContext'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import Field from '../ui/Field'
import { AlertTriangle } from 'lucide-react'
import { useMemo } from 'react'

const today = () => new Date().toISOString().slice(0, 10)
const defaults = { title: '', courseId: '', levelCode: 'L1', specialtyCode: '', groupId: '', teacherId: '', supervisorId: '', roomId: '', examDate: today(), period: 0, duration: 120, type: 'Partiel' }

export default function ExamForm({ open, onClose, exam = null }) {
  const { data, saveExam } = useData()
  const periods = usePeriods()
  const {
    register, handleSubmit, reset, watch, setValue,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(examSchema), defaultValues: defaults })

  useEffect(() => {
    if (!open) return
    reset(exam ? {
      title: exam.title ?? '',
      courseId: exam.courseId ?? '',
      levelCode: exam.levelCode ?? 'L1',
      specialtyCode: exam.specialtyCode ?? '',
      groupId: exam.groupId ?? '',
      teacherId: exam.teacherId ?? '',
      supervisorId: exam.supervisorId ?? '',
      roomId: exam.roomId ?? '',
      examDate: exam.examDate ?? today(),
      period: Number(exam.period ?? 0),
      duration: exam.duration ?? 120,
      type: exam.type ?? 'Partiel',
    } : defaults)
  }, [open, exam, reset])

  const values = watch()
  const conflicts = useMemo(() => {
    if (!open || !data || !values.roomId || !values.examDate) return []
    return checkExamConflicts({ ...values, id: exam?.id }, data)
  }, [open, data, values, exam?.id])

  const onSubmit = async (form) => {
    const result = await saveExam({ ...form, id: exam?.id, period: Number(form.period), duration: Number(form.duration) }, form.title)
    if (result?.ok) onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={exam ? 'Modifier l’examen' : 'Planifier un examen'} subtitle="Vérification des chevauchements de salles, groupes et surveillants." width="max-w-2xl">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Intitulé de l’examen" error={errors.title} className="sm:col-span-2"><input className="input" placeholder="Ex. Partiel Algèbre I" {...register('title')} /></Field>
          <Field label="Matière" error={errors.courseId}>
            <select className="input" {...register('courseId', { onChange: (e) => {
              const c = (data?.courses ?? []).find((x) => x.id === e.target.value)
              if (c) { setValue('levelCode', c.levelCode); setValue('specialtyCode', c.specialtyCode); setValue('teacherId', c.teacherId || values.teacherId) }
            } })}>
              <option value="">Sélectionner</option>
              {(data?.courses ?? []).map((c) => <option key={c.id} value={c.id}>{c.code} – {c.name}</option>)}
            </select>
          </Field>
          <Field label="Type" error={errors.type}>
            <select className="input" {...register('type')}>{EXAM_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}</select>
          </Field>
          <Field label="Niveau"><select className="input" {...register('levelCode')}>{(data?.levels ?? []).map((l) => <option key={l.id} value={l.code}>{l.code}</option>)}</select></Field>
          <Field label="Filière" error={errors.specialtyCode}><select className="input" {...register('specialtyCode')}><option value="">Sélectionner</option>{(data?.specialties ?? []).map((s) => <option key={s.id} value={s.code}>{s.code}</option>)}</select></Field>
          <Field label="Groupe" error={errors.groupId}>
            <select className="input" {...register('groupId')}>
              <option value="">Sélectionner</option>
              {(data?.groups ?? []).map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
          </Field>
          <Field label="Salle" error={errors.roomId}>
            <select className="input" {...register('roomId')}>
              <option value="">Sélectionner</option>
              {(data?.rooms ?? []).map((r) => <option key={r.id} value={r.id}>{r.name} ({r.capacity} pl.)</option>)}
            </select>
          </Field>
          <Field label="Enseignant responsable" error={errors.teacherId}>
            <select className="input" {...register('teacherId')}>
              <option value="">Sélectionner</option>
              {(data?.teachers ?? []).map((t) => <option key={t.id} value={t.id}>{t.firstName} {t.lastName}</option>)}
            </select>
          </Field>
          <Field label="Surveillant">
            <select className="input" {...register('supervisorId')}>
              <option value="">Aucun</option>
              {(data?.teachers ?? []).map((t) => <option key={t.id} value={t.id}>{t.firstName} {t.lastName}</option>)}
            </select>
          </Field>
          <Field label="Date" error={errors.examDate}><input className="input" type="date" {...register('examDate')} /></Field>
          <Field label="Créneau" error={errors.period}>
            <select className="input" {...register('period')}>{periods.map((p) => <option key={p.id} value={p.id}>{p.code} · {p.label}</option>)}</select>
          </Field>
          <Field label="Durée (minutes)" error={errors.duration}><input className="input" type="number" min="30" max="360" step="15" {...register('duration')} /></Field>
        </div>

        {conflicts.length > 0 && (
          <div className="rounded-lg border border-busy-accent/25 bg-busy-bg p-3 text-[10px] text-[#8e2a41]">
            <div className="flex items-center gap-1.5 font-extrabold"><AlertTriangle size={14} /> Conflit d’examen détecté</div>
            <ul className="mt-1.5 list-disc pl-5">{conflicts.map((c, i) => <li key={i}><strong>{c.title} :</strong> {c.message}</li>)}</ul>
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
