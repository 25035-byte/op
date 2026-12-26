import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { groupSchema } from '../../utils/validators'
import { SEMESTERS } from '../../constants/academic'
import { useData } from '../../context/DataContext'
import Field, { Select } from '../ui/Field'
import FormDialog, { FormSection, formHost } from './FormDialog'
import { levelOptions, plainOptions, specialtyOptions } from './options'

function Body({ onClose, group }) {
  const { data, saveEntity } = useData()
  const form = useForm({
    resolver: zodResolver(groupSchema),
    mode: 'onTouched',
    defaultValues: {
      code: group?.code ?? '', name: group?.name ?? '', levelCode: group?.levelCode ?? 'L1', specialtyCode: group?.specialtyCode ?? '',
      semester: group?.semester ?? (group ? '' : 'S1'), size: group?.size ?? 30,
    },
  })
  const { register, formState: { errors } } = form
  // Un semestre hors liste présent dans les données reste sélectionnable.
  const semesters = [...new Set([...SEMESTERS, ...data.groups.map((g) => g.semester).filter(Boolean)])]

  const onSubmit = async (values) => {
    const code = values.code.trim().toUpperCase()
    if (data.groups.some((g) => g.id !== group?.id && g.code.toUpperCase() === code)) { form.setError('code', { message: 'Ce code est déjà utilisé par un autre groupe.' }); return }
    // Le code d’un groupe existant garde sa casse : les étudiants y sont rattachés par ce code.
    const result = await saveEntity('groups', { ...values, id: group?.id, code: group?.code.toUpperCase() === code ? group.code : code }, values.name)
    if (result?.ok) onClose()
  }

  return (
    <FormDialog form={form} onSubmit={onSubmit} onClose={onClose} title={group ? 'Modifier le groupe' : 'Nouveau groupe'}>
      <FormSection title="Groupe">
        <Field label="Nom affiché" required error={errors.name}><input className="input" placeholder="Ex. L1-DSI - TD G6" {...register('name')} /></Field>
        <Field label="Code" required error={errors.code}><input className="input" autoCapitalize="characters" placeholder="Ex. L1-DSI-G1" {...register('code')} /></Field>
        <Field label="Effectif" required error={errors.size} hint="Comparé à la capacité des salles."><input className="input" type="number" inputMode="numeric" min="1" max="300" {...register('size')} /></Field>
      </FormSection>
      <FormSection title="Rattachement">
        <Field label="Niveau" required error={errors.levelCode}><Select options={levelOptions(data)} {...register('levelCode')} /></Field>
        <Field label="Filière" required error={errors.specialtyCode}><Select placeholder="Choisir une filière" options={specialtyOptions(data)} {...register('specialtyCode')} /></Field>
        <Field label="Semestre"><Select placeholder="Aucun" options={plainOptions(semesters)} {...register('semester')} /></Field>
      </FormSection>
    </FormDialog>
  )
}

export default formHost(Body)
