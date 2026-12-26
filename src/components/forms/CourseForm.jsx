import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { courseSchema } from '../../utils/validators'
import { SESSION_TYPES } from '../../constants/academic'
import { useData } from '../../context/DataContext'
import Field, { Select } from '../ui/Field'
import FormDialog, { FormSection, formHost } from './FormDialog'
import { levelOptions, plainOptions, specialtyOptions, teacherOptions } from './options'

function Body({ onClose, course }) {
  const { data, saveEntity } = useData()
  const form = useForm({
    resolver: zodResolver(courseSchema),
    mode: 'onTouched',
    defaultValues: {
      code: course?.code ?? '', name: course?.name ?? '', credits: course?.credits ?? 2, levelCode: course?.levelCode ?? 'L1',
      specialtyCode: course?.specialtyCode ?? '', teacherId: course?.teacherId ?? '', sessionType: course?.sessionType ?? 'Cours',
    },
  })
  const { register, formState: { errors } } = form

  const onSubmit = async (values) => {
    const code = values.code.trim().toUpperCase()
    if (data.courses.some((c) => c.id !== course?.id && c.code === code)) { form.setError('code', { message: 'Ce code est déjà utilisé par une autre matière.' }); return }
    const result = await saveEntity('courses', { ...values, id: course?.id, code }, `${code} – ${values.name}`)
    if (result?.ok) onClose()
  }

  return (
    <FormDialog form={form} onSubmit={onSubmit} onClose={onClose} title={course ? 'Modifier la matière' : 'Nouvelle matière'}>
      <FormSection title="Matière">
        <Field label="Intitulé" required error={errors.name} className="sm:col-span-2"><input className="input" placeholder="Ex. Algorithmique" {...register('name')} /></Field>
        <Field label="Code" required error={errors.code}><input className="input" autoCapitalize="characters" placeholder="Ex. INF101" {...register('code')} /></Field>
        <Field label="Crédits" required error={errors.credits}><input className="input" type="number" inputMode="numeric" min="1" max="10" {...register('credits')} /></Field>
      </FormSection>
      <FormSection title="Rattachement">
        <Field label="Niveau" required error={errors.levelCode}><Select options={levelOptions(data)} {...register('levelCode')} /></Field>
        <Field label="Filière" required error={errors.specialtyCode}><Select placeholder="Choisir une filière" options={specialtyOptions(data)} {...register('specialtyCode')} /></Field>
        <Field label="Enseignant" required error={errors.teacherId}><Select placeholder="Choisir un enseignant" options={teacherOptions(data)} {...register('teacherId')} /></Field>
        <Field label="Type de séance" required error={errors.sessionType}><Select options={plainOptions(SESSION_TYPES)} {...register('sessionType')} /></Field>
      </FormSection>
    </FormDialog>
  )
}

export default formHost(Body)
