import { useMemo } from 'react'
import { BookOpen, CalendarRange } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useData } from '../context/DataContext'
import { useLookup } from '../hooks/useLookup'
import { describeReferences } from '../utils/alerts'
import { TYPE_TONES } from '../utils/timetable'
import Badge from '../components/ui/Badge'
import CatalogPage from '../components/catalog/CatalogPage'
import CourseForm from '../components/forms/CourseForm'

const FILTERS_BASE = [
  { key: 'levelCode', label: 'Niveau', get: (c) => c.levelCode },
  { key: 'specialtyCode', label: 'Filière', allLabel: 'Toutes', get: (c) => c.specialtyCode },
]

export default function Courses() {
  const { data, deleteEntity } = useData()
  const lookup = useLookup()
  const filters = useMemo(() => [
    ...FILTERS_BASE,
    { key: 'teacherId', label: 'Enseignant', get: (c) => c.teacherId, optionLabel: lookup.teacherName },
    { key: 'sessionType', label: 'Type', get: (c) => c.sessionType },
  ], [lookup])
  const searchText = useMemo(() => (c) => `${c.code} ${c.name} ${c.specialtyCode} ${c.levelCode} ${lookup.teacherName(c.teacherId)}`, [lookup])

  return (
    <CatalogPage
      storageKey="matieres" title="Matières" subtitle="Cours, crédits, niveaux et enseignants assignés." noun={['matière', 'matières']} emptyIcon={BookOpen}
      items={data.courses} searchText={searchText} searchPlaceholder="Intitulé, code, enseignant…" filters={filters} defaultSort={{ key: 'code' }}
      columns={[
        { key: 'code', header: 'Code', sort: (c) => c.code, render: (c) => c.code, nowrap: true },
        { key: 'name', header: 'Intitulé', sort: (c) => c.name, render: (c) => c.name, opens: true },
        { key: 'level', header: 'Niveau', sort: (c) => `${c.levelCode} ${c.specialtyCode}`, render: (c) => `${c.levelCode} · ${c.specialtyCode}`, nowrap: true },
        { key: 'teacher', header: 'Enseignant', sort: (c) => lookup.teacherName(c.teacherId), render: (c) => lookup.teacherName(c.teacherId) },
        { key: 'type', header: 'Type', sort: (c) => c.sessionType, render: (c) => <Badge tone={TYPE_TONES[c.sessionType]}>{c.sessionType}</Badge> },
        { key: 'credits', header: 'Crédits', align: 'right', sort: (c) => Number(c.credits), render: (c) => c.credits },
      ]}
      card={(c) => ({
        title: c.name, lines: [`${c.code} · ${c.levelCode} ${c.specialtyCode}`, lookup.teacherName(c.teacherId)],
        badges: <><Badge tone={TYPE_TONES[c.sessionType]}>{c.sessionType}</Badge><Badge>{c.credits} crédits</Badge></>,
      })}
      detailRows={(c) => [
        ['Code', c.code], ['Crédits', c.credits], ['Niveau', lookup.level(c.levelCode)?.name ?? c.levelCode], ['Filière', lookup.specialty(c.specialtyCode)?.name ?? c.specialtyCode],
        ['Enseignant', lookup.teacherName(c.teacherId)], ['Type', c.sessionType], ['Utilisation', describeReferences(data, 'courseId', c.id) || 'Aucune séance'],
      ]}
      detailActions={(c) => <Link to={`/emploi-du-temps?matiere=${c.id}`} className="btn btn-secondary mt-4 w-full"><CalendarRange size={16} aria-hidden="true" /> Voir dans le planning</Link>}
      exportConfig={{ title: 'Catalogue des matières', file: 'matieres', sheet: 'Matières', headers: ['Code', 'Intitulé', 'Crédits', 'Niveau', 'Filière', 'Enseignant', 'Type'], row: (c) => [c.code, c.name, c.credits, c.levelCode, c.specialtyCode, lookup.teacherName(c.teacherId), c.sessionType] }}
      addLabel="Nouvelle matière" Form={CourseForm} formProps={(course) => ({ course })}
      deleteTitle="Supprimer cette matière ?" deleteText="sera retirée du catalogue." blockedBy={(c) => describeReferences(data, 'courseId', c.id)}
      onDelete={(c) => deleteEntity('courses', c.id, `${c.code} – ${c.name}`)}
    />
  )
}
