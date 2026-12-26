import { useMemo } from 'react'
import { CalendarRange, Mail, Phone, UserCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useData } from '../context/DataContext'
import { useLookup } from '../hooks/useLookup'
import { getTeacherHours } from '../services/teacherService'
import { describeReferences } from '../utils/alerts'
import { plural } from '../utils/text'
import Badge from '../components/ui/Badge'
import CatalogPage from '../components/catalog/CatalogPage'
import TeacherForm from '../components/forms/TeacherForm'

const FILTERS = [{ key: 'specialtyCode', label: 'Filière', allLabel: 'Toutes', get: (t) => t.specialtyCode }]
const searchText = (t) => `${t.firstName} ${t.lastName} ${t.email} ${t.phone} ${t.specialtyCode}`
const fullName = (t) => `${t.firstName} ${t.lastName}`

function Load({ teacher }) {
  const over = teacher.hours > teacher.max
  return (
    <span className="flex items-center gap-2.5">
      <span className="h-1.5 w-16 overflow-hidden rounded-full bg-line"><span className={`block h-full rounded-full ${over ? 'bg-danger' : 'bg-primary'}`} style={{ width: `${Math.min(100, (teacher.hours / teacher.max) * 100)}%` }} /></span>
      <span className={`whitespace-nowrap tabular-nums ${over ? 'font-semibold text-danger-ink' : ''}`}>{teacher.hours} h / {teacher.max} h</span>
    </span>
  )
}

export default function Enseignants() {
  const { data, deleteEntity } = useData()
  const lookup = useLookup()
  const items = useMemo(() => data.teachers.map((t) => ({
    ...t, max: t.maxHours ?? 20, hours: getTeacherHours(data.scheduleEntries, t.id), sessions: data.scheduleEntries.filter((e) => e.teacherId === t.id).length,
  })), [data])

  return (
    <CatalogPage
      storageKey="enseignants" title="Enseignants" subtitle="Coordonnées, filières et charge hebdomadaire." noun={['enseignant', 'enseignants']} emptyIcon={UserCheck}
      items={items} searchText={searchText} searchPlaceholder="Nom, email, téléphone…" filters={FILTERS} defaultSort={{ key: 'name' }}
      columns={[
        { key: 'name', header: 'Nom', sort: (t) => `${t.lastName} ${t.firstName}`, render: fullName, opens: true },
        { key: 'email', header: 'Email', render: (t) => (t.email ? <a className="hover:text-primary-ink hover:underline" href={`mailto:${t.email}`}>{t.email}</a> : '—') },
        { key: 'phone', header: 'Téléphone', render: (t) => t.phone || '—', nowrap: true },
        { key: 'specialty', header: 'Filière', sort: (t) => t.specialtyCode, render: (t) => t.specialtyCode ?? '—' },
        { key: 'load', header: 'Charge', sort: (t) => t.hours / t.max, render: (t) => <Load teacher={t} /> },
      ]}
      card={(t) => ({ title: fullName(t), lines: [t.email, <span key="c" className="mt-2 block"><Load teacher={t} /></span>], badges: <><Badge tone="primary">{t.specialtyCode ?? '—'}</Badge><Badge>{plural(t.sessions, 'séance')}</Badge></> })}
      detailRows={(t) => [
        ['Filière', lookup.specialty(t.specialtyCode)?.name ?? t.specialtyCode], ['Email', t.email], ['Téléphone', t.phone], ['Charge', <Load key="l" teacher={t} />],
        ['Utilisation', describeReferences(data, 'teacherId', t.id) || 'Aucune séance'],
      ]}
      detailActions={(t) => (
        <div className="mt-4 flex flex-wrap gap-2 [&>*]:flex-1">
          <Link to={`/emploi-du-temps?enseignant=${t.id}`} className="btn btn-secondary"><CalendarRange size={16} aria-hidden="true" /> Disponibilité</Link>
          {t.phone && <a href={`tel:${t.phone.replace(/\s/g, '')}`} className="btn btn-secondary"><Phone size={16} aria-hidden="true" /> Appeler</a>}
          {t.email && <a href={`mailto:${t.email}`} className="btn btn-secondary"><Mail size={16} aria-hidden="true" /> Écrire</a>}
        </div>
      )}
      exportConfig={{ title: 'Liste des enseignants', file: 'enseignants', sheet: 'Enseignants', headers: ['Nom', 'Email', 'Téléphone', 'Filière', 'Charge / Max', 'Séances'], row: (t) => [fullName(t), t.email || '—', t.phone || '—', t.specialtyCode ?? '—', `${t.hours} h / ${t.max} h`, t.sessions] }}
      addLabel="Nouvel enseignant" Form={TeacherForm} formProps={(teacher) => ({ teacher })}
      deleteTitle="Supprimer cet enseignant ?" deleteText="sera retiré de l’annuaire." blockedBy={(t) => describeReferences(data, 'teacherId', t.id)}
      onDelete={(t) => deleteEntity('teachers', t.id, fullName(t))}
    />
  )
}
