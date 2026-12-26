import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { teacherSchema } from '../../utils/validators'
import { useData } from '../../context/DataContext'
import Field, { Select } from '../ui/Field'
import FormDialog, { FormSection, formHost } from './FormDialog'
import { specialtyOptions } from './options'

function Body({ onClose, teacher }) {
  const { data, saveEntity } = useData()
  const form = useForm({
    resolver: zodResolver(teacherSchema),
    mode: 'onTouched',
    defaultValues: {
      firstName: teacher?.firstName ?? '', lastName: teacher?.lastName ?? '', email: teacher?.email ?? '', phone: teacher?.phone ?? '',
      specialtyCode: teacher?.specialtyCode ?? '', maxHours: teacher?.maxHours ?? 20,
    },
  })
  const { register, formState: { errors } } = form

  const onSubmit = async (values) => {
    const result = await saveEntity('teachers', { ...values, id: teacher?.id, active: teacher?.active ?? true }, `${values.firstName} ${values.lastName}`)
    if (result?.ok) onClose()
  }

  return (
    <FormDialog form={form} onSubmit={onSubmit} onClose={onClose} title={teacher ? 'Modifier l’enseignant' : 'Nouvel enseignant'}>
      <FormSection title="Identité">
        <Field label="Prénom" required error={errors.firstName}><input className="input" autoComplete="off" {...register('firstName')} /></Field>
        <Field label="Nom" required error={errors.lastName}><input className="input" autoComplete="off" {...register('lastName')} /></Field>
      </FormSection>
      <FormSection title="Coordonnées">
        <Field label="Adresse email" error={errors.email}><input className="input" type="email" inputMode="email" autoComplete="off" {...register('email')} /></Field>
        <Field label="Téléphone"><input className="input" type="tel" autoComplete="off" {...register('phone')} /></Field>
      </FormSection>
      <FormSection title="Service">
        <Field label="Filière" required error={errors.specialtyCode}><Select placeholder="Choisir une filière" options={specialtyOptions(data)} {...register('specialtyCode')} /></Field>
        <Field label="Volume horaire maximal par semaine" required error={errors.maxHours}><input className="input" type="number" inputMode="numeric" min="1" max="40" {...register('maxHours')} /></Field>
      </FormSection>
    </FormDialog>
  )
}

export default formHost(Body)
