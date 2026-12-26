import { useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { eventSchema } from '../../utils/validators'
import { detectDatedOverlaps } from '../../utils/conflictDetection'
import { formatTime, toISODate } from '../../utils/dates'
import { checkEventConflicts } from '../../services/eventService'
import { buildConflictContext } from '../../services/teacherService'
import { EVENT_CATEGORIES } from '../../constants/academic'
import { useData } from '../../context/DataContext'
import { useLookup } from '../../hooks/useLookup'
import Field, { Select } from '../ui/Field'
import FormDialog, { Checks, FormSection, formHost } from './FormDialog'
import { plainOptions, roomOptions, teacherOptions } from './options'

function Body({ onClose, event }) {
  const { data, saveEvent } = useData()
  const lookup = useLookup()
  const form = useForm({
    resolver: zodResolver(eventSchema),
    mode: 'onTouched',
    defaultValues: {
      title: event?.title ?? '', description: event?.description ?? '', category: event?.category ?? 'Soutenance',
      eventDate: event?.eventDate ?? toISODate(new Date()), startTime: formatTime(event?.startTime ?? '09:00'), endTime: formatTime(event?.endTime ?? '11:00'),
      location: event?.location ?? '', roomId: event?.roomId ?? '', organizerId: event?.organizerId ?? '', participants: (event?.participants ?? []).join(', '),
    },
  })
  const { register, watch, setValue, getValues, formState: { errors } } = form
  const values = watch()

  const { conflicts, warnings } = useMemo(() => {
    if (!values.eventDate) return { conflicts: [], warnings: [] }
    const blocking = checkEventConflicts({ ...values, id: event?.id }, data)
    return {
      conflicts: blocking,
      warnings: blocking.length ? [] : detectDatedOverlaps({
        kind: 'event', id: event?.id, date: values.eventDate, startTime: values.startTime, endTime: values.endTime, roomId: values.roomId, teacherIds: [values.organizerId],
      }, data, buildConflictContext(data)),
    }
  }, [data, values, event?.id])

  const onSubmit = async (fields) => {
    const participants = (fields.participants ?? '').split(',').map((s) => s.trim()).filter(Boolean)
    const result = await saveEvent({ ...fields, id: event?.id, participants }, fields.title)
    if (result?.ok) onClose()
  }

  return (
    <FormDialog form={form} onSubmit={onSubmit} onClose={onClose} blocked={conflicts.length > 0} title={event ? 'Modifier l’événement' : 'Nouvel événement'}>
      <FormSection title="Événement">
        <Field label="Titre" required error={errors.title} className="sm:col-span-2"><input className="input" {...register('title')} /></Field>
        <Field label="Catégorie" required error={errors.category}><Select options={plainOptions(EVENT_CATEGORIES)} {...register('category')} /></Field>
        <Field label="Organisateur"><Select placeholder="Aucun" options={teacherOptions(data)} {...register('organizerId')} /></Field>
        <Field label="Description" className="sm:col-span-2"><textarea className="input" rows="3" {...register('description')} /></Field>
      </FormSection>
      <FormSection title="Date et lieu">
        <Field label="Date" required error={errors.eventDate} className="sm:col-span-2"><input className="input" type="date" {...register('eventDate')} /></Field>
        <Field label="Heure de début" required error={errors.startTime}><input className="input" type="time" {...register('startTime', { deps: ['endTime'] })} /></Field>
        <Field label="Heure de fin" required error={errors.endTime}><input className="input" type="time" {...register('endTime')} /></Field>
        <Field label="Salle à réserver" hint="Laissez vide si l’événement a lieu hors d’une salle.">
          <Select
            placeholder="Aucune réservation" options={roomOptions(data)}
            {...register('roomId', { onChange: (e) => {
              const room = lookup.room(e.target.value)
              const known = data.rooms.some((r) => r.name === getValues('location'))
              if (room && (!getValues('location') || known)) setValue('location', room.name, { shouldDirty: true, shouldValidate: true })
            } })}
          />
        </Field>
        <Field label="Lieu affiché" required error={errors.location}><input className="input" placeholder="Ex. Campus SupNum" {...register('location')} /></Field>
      </FormSection>
      <FormSection title="Participants">
        <Field label="Participants" hint="Séparez les noms par des virgules." className="sm:col-span-2"><input className="input" {...register('participants')} /></Field>
      </FormSection>
      <Checks conflicts={conflicts} warnings={warnings} />
    </FormDialog>
  )
}

export default formHost(Body)
