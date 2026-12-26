import { useMemo } from 'react'
import { CalendarRange, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useData } from '../context/DataContext'
import { useLookup } from '../hooks/useLookup'
import { describeReferences } from '../utils/alerts'
import { plural } from '../utils/text'
import Badge from '../components/ui/Badge'
import CatalogPage from '../components/catalog/CatalogPage'
import GroupForm from '../components/forms/GroupForm'

const FILTERS = [
  { key: 'levelCode', label: 'Niveau', get: (g) => g.levelCode },
  { key: 'specialtyCode', label: 'Filière', allLabel: 'Toutes', get: (g) => g.specialtyCode },
  { key: 'semester', label: 'Semestre', get: (g) => g.semester },
]
const searchText = (g) => `${g.code} ${g.name} ${g.specialtyCode} ${g.levelCode} ${g.semester}`

export default function Groupes() {
  const { data, deleteEntity } = useData()
  const lookup = useLookup()
  const items = useMemo(() => data.groups.map((g) => ({ ...g, sessions: data.scheduleEntries.filter((e) => e.groupId === g.id).length })), [data])

  return (
    <CatalogPage
      storageKey="groupes" title="Groupes" subtitle="Groupes de cours, TD et TP avec leurs effectifs." noun={['groupe', 'groupes']} emptyIcon={Users}
      items={items} searchText={searchText} searchPlaceholder="Nom, code, filière…" filters={FILTERS} defaultSort={{ key: 'name' }}
      columns={[
        { key: 'name', header: 'Nom', sort: (g) => g.name, render: (g) => g.name, opens: true },
        { key: 'code', header: 'Code', sort: (g) => g.code, render: (g) => g.code },
        { key: 'level', header: 'Niveau', sort: (g) => `${g.levelCode} ${g.specialtyCode}`, render: (g) => `${g.levelCode} · ${g.specialtyCode}`, nowrap: true },
        { key: 'semester', header: 'Semestre', sort: (g) => g.semester, render: (g) => g.semester || '—' },
        { key: 'size', header: 'Effectif', align: 'right', sort: (g) => Number(g.size), render: (g) => g.size ?? '—' },
        { key: 'sessions', header: 'Séances', align: 'right', sort: (g) => g.sessions, render: (g) => g.sessions },
      ]}
      card={(g) => ({
        title: g.name, lines: [g.code],
        badges: <><Badge tone="primary">{g.levelCode} · {g.specialtyCode}</Badge>{g.semester && <Badge>{g.semester}</Badge>}<Badge>{g.size ?? '—'} étudiants</Badge><Badge>{plural(g.sessions, 'séance')}</Badge></>,
      })}
      detailRows={(g) => [
        ['Code', g.code], ['Niveau', lookup.level(g.levelCode)?.name ?? g.levelCode], ['Filière', lookup.specialty(g.specialtyCode)?.name ?? g.specialtyCode],
        ['Semestre', g.semester], ['Effectif', g.size && `${g.size} étudiants`], ['Utilisation', describeReferences(data, 'groupId', g.id) || 'Aucune séance'],
      ]}
      detailActions={(g) => <Link to={`/emploi-du-temps?groupe=${g.id}`} className="btn btn-secondary mt-4 w-full"><CalendarRange size={16} aria-hidden="true" /> Voir l’emploi du temps</Link>}
      exportConfig={{ title: 'Liste des groupes', file: 'groupes', sheet: 'Groupes', headers: ['Code', 'Nom', 'Niveau', 'Filière', 'Semestre', 'Effectif', 'Séances'], row: (g) => [g.code, g.name, g.levelCode, g.specialtyCode, g.semester || '—', g.size ?? '—', g.sessions] }}
      addLabel="Nouveau groupe" Form={GroupForm} formProps={(group) => ({ group })}
      deleteTitle="Supprimer ce groupe ?" deleteText="sera retiré de la liste des groupes." blockedBy={(g) => describeReferences(data, 'groupId', g.id)}
      onDelete={(g) => deleteEntity('groups', g.id, g.name)}
    />
  )
}
