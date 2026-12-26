import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { DAYS, PERIODS, SESSION_TYPES } from '../../constants/academic'
import { scheduleEntrySchema } from '../../utils/validators'
import { detectCapacityIssue } from '../../utils/conflictDetection'
import { checkScheduleEntry } from '../../services/scheduleService'
import { useData } from '../../context/DataContext'
import { useLookup } from '../../hooks/useLookup'
import Field, { Select } from '../ui/Field'
import FormDialog, { Checks, FormSection, formHost } from './FormDialog'
import { courseOptions, groupOptions, levelOptions, matchingAcademic, plainOptions, roomOptions, specialtyOptions, teacherOptions } from './options'

function Body({ onClose, entry, initial = {} }) {
  const { data, saveEntry } = useData()
  const lookup = useLookup()
  const initialCourse = lookup.course(entry?.courseId ?? initial.courseId)
  const initialGroup = lookup.group(entry?.groupId ?? initial.groupId)
  const [levelCode, setLevelCode] = useState(initialGroup?.levelCode ?? initialCourse?.levelCode ?? initial.levelCode ?? '')
  const [specialtyCode, setSpecialtyCode] = useState(initialGroup?.specialtyCode ?? initialCourse?.specialtyCode ?? initial.specialtyCode ?? '')

  const form = useForm({
    resolver: zodResolver(scheduleEntrySchema),
    mode: 'onTouched',
    defaultValues: {
      teacherId: entry?.teacherId ?? (initial.teacherId || initialCourse?.teacherId || ''),
      courseId: entry?.courseId ?? initial.courseId ?? '',
      groupId: entry?.groupId ?? initial.groupId ?? '',
      roomId: entry?.roomId ?? initial.roomId ?? '',
      day: Number(entry?.day ?? initial.day ?? 0),
      period: Number(entry?.period ?? initial.period ?? 0),
      sessionType: entry?.sessionType ?? initialCourse?.sessionType ?? 'Cours',
      notes: entry?.notes ?? '',
    },
  })
  const { register, watch, setValue, formState: { errors } } = form
  const values = watch()
  const change = { shouldDirty: true, shouldValidate: true }

  const conflicts = useMemo(
    () => (values.teacherId || values.roomId || values.groupId ? checkScheduleEntry({ ...values, id: entry?.id }, data) : []),
    [data, values, entry?.id],
  )
  const capacity = detectCapacityIssue(values, data)
  const courses = matchingAcademic(data.courses, { levelCode, specialtyCode }, values.courseId)
  const groups = matchingAcademic(data.groups, { levelCode, specialtyCode }, values.groupId)
  const course = lookup.course(values.courseId)

  const narrow = (setter) => (e) => {
    setter(e.target.value)
    setValue('courseId', '', { shouldDirty: true })
    setValue('groupId', '', { shouldDirty: true })
  }

  const onSubmit = async (fields) => {
    const payload = { ...fields, id: entry?.id, day: Number(fields.day), period: Number(fields.period), academicYear: entry?.academicYear ?? data.academicYear }
    const label = `${lookup.courseLabel(payload.courseId) || 'Séance'} · ${lookup.group(payload.groupId)?.name ?? ''}`
    const result = await saveEntry(payload, label)
    if (result?.ok) onClose()
  }

  return (
    <FormDialog
      form={form} onSubmit={onSubmit} onClose={onClose} blocked={conflicts.length > 0}
      title={entry ? 'Modifier la séance' : 'Nouvelle séance'} subtitle="La séance se répète chaque semaine."
    >
      <FormSection title="Matière et groupe">
        <Field label="Niveau"><Select placeholder="Tous les niveaux" options={levelOptions(data)} value={levelCode} onChange={narrow(setLevelCode)} /></Field>
        <Field label="Filière"><Select placeholder="Toutes les filières" options={specialtyOptions(data)} value={specialtyCode} onChange={narrow(setSpecialtyCode)} /></Field>
        <Field label="Matière" required error={errors.courseId} hint={course ? `Code ${course.code}` : undefined}>
          <Select
            placeholder="Choisir une matière" options={courseOptions(courses)}
            {...register('courseId', { onChange: (e) => {
              const next = lookup.course(e.target.value)
              if (!next) return
              if (next.teacherId) setValue('teacherId', next.teacherId, change)
              if (!entry && next.sessionType) setValue('sessionType', next.sessionType, change)
            } })}
          />
        </Field>
        <Field label="Groupe" required error={errors.groupId}><Select placeholder="Choisir un groupe" options={groupOptions(groups)} {...register('groupId')} /></Field>
      </FormSection>
      <FormSection title="Horaire et lieu">
        <Field label="Jour" required error={errors.day}><Select options={DAYS.map((d) => ({ value: d.id, label: d.label }))} {...register('day')} /></Field>
        <Field label="Créneau" required error={errors.period}><Select options={PERIODS.map((p) => ({ value: p.id, label: `${p.code} · ${p.label}` }))} {...register('period')} /></Field>
        <Field label="Salle" required error={errors.roomId}><Select placeholder="Choisir une salle" options={roomOptions(data)} {...register('roomId')} /></Field>
        <Field label="Type de séance" required error={errors.sessionType}><Select options={plainOptions(SESSION_TYPES)} {...register('sessionType')} /></Field>
      </FormSection>
      <FormSection title="Encadrement">
        <Field label="Enseignant" required error={errors.teacherId}><Select placeholder="Choisir un enseignant" options={teacherOptions(data)} {...register('teacherId')} /></Field>
        <Field label="Notes (facultatif)"><input className="input" {...register('notes')} /></Field>
      </FormSection>
      <Checks conflicts={conflicts} warnings={capacity ? [capacity] : []} />
    </FormDialog>
  )
}

export default formHost(Body)
