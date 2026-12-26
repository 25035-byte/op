import { useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { defenseSchema } from '../../utils/validators'
import { detectDatedOverlaps } from '../../utils/conflictDetection'
import { formatTime, toISODate } from '../../utils/dates'
import { checkDefenseConflicts } from '../../services/eventService'
import { buildConflictContext } from '../../services/teacherService'
import { useData } from '../../context/DataContext'
import { useLookup } from '../../hooks/useLookup'
import Field, { Select } from '../ui/Field'
import FormDialog, { Checks, FormSection, formHost } from './FormDialog'
import { levelOptions, roomOptions, specialtyOptions, teacherOptions } from './options'

function Body({ onClose, defense }) {
  const { data, saveDefense } = useData()
  const lookup = useLookup()
  const form = useForm({
    resolver: zodResolver(defenseSchema),
    mode: 'onTouched',
    defaultValues: {
      title: defense?.title ?? '', studentId: defense?.studentId ?? '', levelCode: defense?.levelCode ?? '', specialtyCode: defense?.specialtyCode ?? '',
      defenseDate: defense?.defenseDate ?? toISODate(new Date()), startTime: formatTime(defense?.startTime ?? '10:00'), endTime: formatTime(defense?.endTime ?? '11:00'),
      roomId: defense?.roomId ?? '', supervisorId: defense?.supervisorId ?? '', jury: (defense?.jury ?? []).join(', '),
    },
  })
  const { register, watch, setValue, formState: { errors } } = form
  const values = watch()

  const { conflicts, warnings } = useMemo(() => {
    if (!values.defenseDate) return { conflicts: [], warnings: [] }
    const blocking = checkDefenseConflicts({ ...values, id: defense?.id }, data)
    return {
      conflicts: blocking,
      warnings: blocking.length ? [] : detectDatedOverlaps({
        kind: 'defense', id: defense?.id, date: values.defenseDate, startTime: values.startTime, endTime: values.endTime, roomId: values.roomId, teacherIds: [values.supervisorId],
      }, data, buildConflictContext(data)),
    }
  }, [data, values, defense?.id])

  const onSubmit = async (fields) => {
    const jury = (fields.jury ?? '').split(',').map((s) => s.trim()).filter(Boolean)
    const result = await saveDefense({ ...fields, id: defense?.id, jury }, fields.title)
    if (result?.ok) onClose()
  }

  return (
    <FormDialog form={form} onSubmit={onSubmit} onClose={onClose} blocked={conflicts.length > 0} title={defense ? 'Modifier la soutenance' : 'Nouvelle soutenance'}>
      <FormSection title="Projet">
        <Field label="Titre du projet ou mémoire" required error={errors.title} className="sm:col-span-2"><input className="input" {...register('title')} /></Field>
        <Field label="Étudiant" className="sm:col-span-2">
          <Select
            placeholder="Non précisé" options={data.students.map((s) => ({ value: s.id, label: `${s.firstName} ${s.lastName} (${s.studentNumber})` }))}
            {...register('studentId', { onChange: (e) => {
              const student = lookup.student(e.target.value)
              if (!student) return
              if (student.levelCode) setValue('levelCode', student.levelCode, { shouldDirty: true, shouldValidate: true })
              if (student.specialtyCode) setValue('specialtyCode', student.specialtyCode, { shouldDirty: true, shouldValidate: true })
            } })}
          />
        </Field>
        <Field label="Niveau" required error={errors.levelCode}><Select placeholder="Choisir un niveau" options={levelOptions(data)} {...register('levelCode')} /></Field>
        <Field label="Filière" required error={errors.specialtyCode}><Select placeholder="Choisir une filière" options={specialtyOptions(data)} {...register('specialtyCode')} /></Field>
      </FormSection>
      <FormSection title="Date et lieu">
        <Field label="Date" required error={errors.defenseDate}><input className="input" type="date" {...register('defenseDate')} /></Field>
        <Field label="Salle" required error={errors.roomId}><Select placeholder="Choisir une salle" options={roomOptions(data)} {...register('roomId')} /></Field>
        <Field label="Heure de début" required error={errors.startTime}><input className="input" type="time" {...register('startTime', { deps: ['endTime'] })} /></Field>
        <Field label="Heure de fin" required error={errors.endTime}><input className="input" type="time" {...register('endTime')} /></Field>
      </FormSection>
      <FormSection title="Encadrement et jury">
        <Field label="Encadrant" required error={errors.supervisorId}><Select placeholder="Choisir un encadrant" options={teacherOptions(data)} {...register('supervisorId')} /></Field>
        <Field label="Jury" hint="Séparez les noms par des virgules."><input className="input" {...register('jury')} /></Field>
      </FormSection>
      <Checks conflicts={conflicts} warnings={warnings} />
    </FormDialog>
  )
}

export default formHost(Body)
