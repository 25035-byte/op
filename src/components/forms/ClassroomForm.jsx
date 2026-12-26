import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { classroomSchema } from '../../utils/validators'
import { ROOM_KINDS } from '../../constants/academic'
import { useData } from '../../context/DataContext'
import Field, { Select } from '../ui/Field'
import FormDialog, { FormSection, formHost } from './FormDialog'
import { plainOptions } from './options'

function Body({ onClose, room }) {
  const { data, saveEntity } = useData()
  const form = useForm({
    resolver: zodResolver(classroomSchema),
    mode: 'onTouched',
    defaultValues: {
      code: room?.code ?? '', name: room?.name ?? '', kind: room?.kind ?? 'Salle', capacity: room?.capacity ?? 30,
      building: room?.building ?? '', equipment: (room?.equipment ?? []).join(', '),
    },
  })
  const { register, formState: { errors } } = form

  const onSubmit = async (values) => {
    const code = values.code.trim()
    if (data.rooms.some((r) => r.id !== room?.id && r.code?.toLowerCase() === code.toLowerCase())) { form.setError('code', { message: 'Ce code est déjà utilisé par une autre salle.' }); return }
    const payload = {
      ...values, id: room?.id, code, name: values.name.trim(), active: room?.active ?? true,
      equipment: (values.equipment ?? '').split(',').map((s) => s.trim()).filter(Boolean),
    }
    const result = await saveEntity('rooms', payload, payload.name)
    if (result?.ok) onClose()
  }

  return (
    <FormDialog form={form} onSubmit={onSubmit} onClose={onClose} title={room ? 'Modifier la salle' : 'Nouvelle salle'}>
      <FormSection title="Salle">
        <Field label="Nom" required error={errors.name}><input className="input" placeholder="Ex. Salle 204" {...register('name')} /></Field>
        <Field label="Code" required error={errors.code}><input className="input" placeholder="Ex. Salle 204" {...register('code')} /></Field>
        <Field label="Type" required error={errors.kind}><Select options={plainOptions(ROOM_KINDS)} {...register('kind')} /></Field>
        <Field label="Capacité (places)" required error={errors.capacity}><input className="input" type="number" inputMode="numeric" min="1" max="500" {...register('capacity')} /></Field>
      </FormSection>
      <FormSection title="Emplacement et matériel">
        <Field label="Bâtiment"><input className="input" placeholder="Ex. Bâtiment B" {...register('building')} /></Field>
        <Field label="Équipements" hint="Séparez-les par des virgules."><input className="input" placeholder="Tableau, Vidéoprojecteur" {...register('equipment')} /></Field>
      </FormSection>
    </FormDialog>
  )
}

export default formHost(Body)
