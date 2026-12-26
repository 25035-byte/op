import { useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { examSchema } from '../../utils/validators'
import { detectCapacityIssue, detectDatedOverlaps } from '../../utils/conflictDetection'
import { addMinutes } from '../../utils/timetable'
import { toISODate } from '../../utils/dates'
import { checkExamConflicts } from '../../services/examService'
import { buildConflictContext } from '../../services/teacherService'
import { EXAM_TYPES, PERIODS } from '../../constants/academic'
import { useData } from '../../context/DataContext'
import { useLookup } from '../../hooks/useLookup'
import Field, { Select } from '../ui/Field'
import FormDialog, { Checks, FormSection, formHost } from './FormDialog'
import { courseOptions, groupOptions, levelOptions, matchingAcademic, plainOptions, roomOptions, specialtyOptions, teacherOptions } from './options'

function Body({ onClose, exam }) {
  const { data, saveExam } = useData()
  const lookup = useLookup()
  const form = useForm({
    resolver: zodResolver(examSchema),
    mode: 'onTouched',
    defaultValues: {
      title: exam?.title ?? '', courseId: exam?.courseId ?? '', levelCode: exam?.levelCode ?? '', specialtyCode: exam?.specialtyCode ?? '',
      groupId: exam?.groupId ?? '', teacherId: exam?.teacherId ?? '', supervisorId: exam?.supervisorId ?? '', roomId: exam?.roomId ?? '',
      examDate: exam?.examDate ?? toISODate(new Date()), period: Number(exam?.period ?? 0), duration: exam?.duration ?? 120, type: exam?.type ?? 'Partiel',
    },
  })
  const { register, watch, setValue, getValues, formState: { errors } } = form
  const values = watch()

  const { conflicts, warnings } = useMemo(() => {
    if (!values.examDate) return { conflicts: [], warnings: [] }
    const blocking = checkExamConflicts({ ...values, id: exam?.id }, data)
    const start = PERIODS[values.period]?.start
    const overlaps = blocking.length ? [] : detectDatedOverlaps({
      kind: 'exam', id: exam?.id, date: values.examDate, startTime: start, endTime: addMinutes(start, values.duration),
      roomId: values.roomId, groupId: values.groupId, teacherIds: [values.supervisorId || values.teacherId],
    }, data, buildConflictContext(data))
    return { conflicts: blocking, warnings: [detectCapacityIssue(values, data), ...overlaps].filter(Boolean) }
  }, [data, values, exam?.id])

  const narrow = {
    onChange: () => {
      const current = getValues()
      const group = lookup.group(current.groupId)
      if (group && ((current.levelCode && group.levelCode !== current.levelCode) || (current.specialtyCode && group.specialtyCode !== current.specialtyCode))) setValue('groupId', '', { shouldDirty: true })
    },
  }

  const onSubmit = async (fields) => {
    const result = await saveExam({ ...fields, id: exam?.id, period: Number(fields.period), duration: Number(fields.duration) }, fields.title)
    if (result?.ok) onClose()
  }

  return (
    <FormDialog form={form} onSubmit={onSubmit} onClose={onClose} blocked={conflicts.length > 0} title={exam ? 'Modifier l’examen' : 'Nouvel examen'}>
      <FormSection title="Examen">
        <Field label="Intitulé" required error={errors.title} className="sm:col-span-2"><input className="input" placeholder="Ex. Partiel Algèbre I" {...register('title')} /></Field>
        <Field label="Matière" required error={errors.courseId}>
          <Select
            placeholder="Choisir une matière" options={courseOptions(data.courses)}
            {...register('courseId', { onChange: (e) => {
              const course = lookup.course(e.target.value)
              if (!course) return
              const options = { shouldDirty: true, shouldValidate: true }
              setValue('levelCode', course.levelCode, options)
              setValue('specialtyCode', course.specialtyCode, options)
              if (course.teacherId) setValue('teacherId', course.teacherId, options)
              narrow.onChange()
            } })}
          />
        </Field>
        <Field label="Type" required error={errors.type}><Select options={plainOptions(EXAM_TYPES)} {...register('type')} /></Field>
      </FormSection>
      <FormSection title="Étudiants concernés">
        <Field label="Niveau" required error={errors.levelCode}><Select placeholder="Choisir un niveau" options={levelOptions(data)} {...register('levelCode', narrow)} /></Field>
        <Field label="Filière" required error={errors.specialtyCode}><Select placeholder="Choisir une filière" options={specialtyOptions(data)} {...register('specialtyCode', narrow)} /></Field>
        <Field label="Groupe" required error={errors.groupId}><Select placeholder="Choisir un groupe" options={groupOptions(matchingAcademic(data.groups, values, values.groupId))} {...register('groupId')} /></Field>
      </FormSection>
      <FormSection title="Date et lieu">
        <Field label="Date" required error={errors.examDate}><input className="input" type="date" {...register('examDate')} /></Field>
        <Field label="Créneau" required error={errors.period}><Select options={PERIODS.map((p) => ({ value: p.id, label: `${p.code} · ${p.label}` }))} {...register('period')} /></Field>
        <Field label="Durée (minutes)" required error={errors.duration}><input className="input" type="number" inputMode="numeric" min="30" max="360" step="15" {...register('duration')} /></Field>
        <Field label="Salle" required error={errors.roomId}><Select placeholder="Choisir une salle" options={roomOptions(data)} {...register('roomId')} /></Field>
      </FormSection>
      <FormSection title="Encadrement">
        <Field label="Enseignant responsable" required error={errors.teacherId}><Select placeholder="Choisir un enseignant" options={teacherOptions(data)} {...register('teacherId')} /></Field>
        <Field label="Surveillant"><Select placeholder="Aucun" options={teacherOptions(data)} {...register('supervisorId')} /></Field>
      </FormSection>
      <Checks conflicts={conflicts} warnings={warnings} />
    </FormDialog>
  )
}

export default formHost(Body)
