import { useMemo, useState } from 'react'
import { Building2, CalendarRange } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useData } from '../context/DataContext'
import { getRoomStatus } from '../services/classroomService'
import { describeReferences } from '../utils/alerts'
import { plural } from '../utils/text'
import { currentOrNextSlot } from '../utils/timetable'
import { DAYS, PERIODS, ROOM_KINDS } from '../constants/academic'
import Badge from '../components/ui/Badge'
import CatalogPage from '../components/catalog/CatalogPage'
import ClassroomForm from '../components/forms/ClassroomForm'

const FILTERS = [
  { key: 'kind', label: 'Type', get: (r) => r.kind, order: ROOM_KINDS },
  { key: 'building', label: 'Bâtiment', get: (r) => r.building },
  { key: 'status', label: 'Disponibilité', allLabel: 'Toutes', get: (r) => r.status },
]
const searchText = (r) => `${r.code} ${r.name} ${r.building} ${r.kind} ${(r.equipment ?? []).join(' ')}`
const StatusBadge = ({ room }) => <Badge tone={room.status === 'Libre' ? 'success' : 'danger'}>{room.status}</Badge>

export default function Salles() {
  const { data, deleteEntity } = useData()
  const [slot, setSlot] = useState(() => currentOrNextSlot(new Date()))
  const items = useMemo(() => data.rooms.map((r) => ({
    ...r,
    status: getRoomStatus(r, data.scheduleEntries, slot.day, slot.period).status === 'libre' ? 'Libre' : 'Occupée',
    sessions: data.scheduleEntries.filter((e) => e.roomId === r.id).length,
  })), [data, slot])
  const free = items.filter((r) => r.status === 'Libre').length
  const slotLabel = `${DAYS[slot.day].label} ${PERIODS[slot.period].code}`

  const toolbar = (
    <fieldset className="panel flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3">
      <legend className="sr-only">Vérifier la disponibilité des salles</legend>
      <div className="flex w-full min-w-0 items-center gap-2 sm:w-auto">
        <select aria-label="Jour" className="input sm:w-36" value={slot.day} onChange={(e) => setSlot((s) => ({ ...s, day: Number(e.target.value) }))}>{DAYS.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}</select>
        <select aria-label="Créneau" className="input sm:w-44" value={slot.period} onChange={(e) => setSlot((s) => ({ ...s, period: Number(e.target.value) }))}>{PERIODS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}</select>
      </div>
      <p role="status"><strong className="font-semibold text-success-ink">{plural(free, 'salle libre', 'salles libres')}</strong><span className="text-muted">, {plural(items.length - free, 'occupée')} sur ce créneau</span></p>
    </fieldset>
  )

  return (
    <CatalogPage
      storageKey="salles" title="Salles & Labos" subtitle="Capacités, équipements et disponibilité par créneau." noun={['lieu', 'lieux']} emptyIcon={Building2} toolbar={toolbar}
      items={items} searchText={searchText} searchPlaceholder="Nom, bâtiment, équipement…" filters={FILTERS} defaultSort={{ key: 'name' }}
      columns={[
        { key: 'name', header: 'Nom', sort: (r) => r.name, render: (r) => <>{r.name}{r.code !== r.name && <span className="block font-normal text-muted">{r.code}</span>}</>, opens: true },
        { key: 'kind', header: 'Type', sort: (r) => r.kind, render: (r) => r.kind },
        { key: 'capacity', header: 'Places', align: 'right', sort: (r) => Number(r.capacity), render: (r) => r.capacity },
        { key: 'building', header: 'Bâtiment', sort: (r) => r.building, render: (r) => r.building || '—' },
        { key: 'equipment', header: 'Équipements', render: (r) => (r.equipment ?? []).join(', ') || '—' },
        { key: 'status', header: slotLabel, sort: (r) => r.status, render: (r) => <StatusBadge room={r} /> },
      ]}
      card={(r) => ({
        title: r.name, lines: [[r.building, `${r.capacity} places`].filter(Boolean).join(' · '), (r.equipment ?? []).join(', ')],
        badges: <><StatusBadge room={r} /><Badge>{r.kind}</Badge></>,
      })}
      detailRows={(r) => [
        ['Code', r.code], ['Type', r.kind], ['Capacité', `${r.capacity} places`], ['Bâtiment', r.building], ['Équipements', (r.equipment ?? []).join(', ')],
        [slotLabel, <StatusBadge key="s" room={r} />], ['Utilisation', describeReferences(data, 'roomId', r.id) || 'Aucune séance'],
      ]}
      detailActions={(r) => <Link to={`/emploi-du-temps?salle=${r.id}`} className="btn btn-secondary mt-4 w-full"><CalendarRange size={16} aria-hidden="true" /> Voir l’occupation</Link>}
      exportConfig={{ title: 'Liste des salles et labos', file: 'salles', sheet: 'Salles', headers: ['Code', 'Nom', 'Type', 'Capacité', 'Bâtiment', 'Équipements', 'Séances'], row: (r) => [r.code ?? '—', r.name ?? '—', r.kind ?? '—', r.capacity ?? '—', r.building || '—', (r.equipment ?? []).join(', ') || '—', r.sessions] }}
      addLabel="Nouvelle salle" Form={ClassroomForm} formProps={(room) => ({ room })}
      deleteTitle="Supprimer cette salle ?" deleteText="sera retirée de la liste des salles." blockedBy={(r) => describeReferences(data, 'roomId', r.id)}
      onDelete={(r) => deleteEntity('rooms', r.id, r.name)}
    />
  )
}
