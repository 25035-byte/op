import React, { useMemo, useState } from 'react'
import { Building2, Download, FileSpreadsheet, FileText, Plus, Search } from 'lucide-react'
import { toast } from 'sonner'
import { useData } from '../context/DataContext'
import { useAuth } from '../context/AuthContext'
import { useLookup } from '../hooks/useLookup'
import { canManageAcademicData } from '../services/authService'
import { getRoomStatus, searchRooms } from '../services/classroomService'
import { exportExcelSchedule, exportGoogleSitesCsv, exportWeeklyGrid } from '../utils/exportUtils'
import { DAYS, ROOM_KINDS } from '../constants/academic'
import { usePeriods } from '../hooks/usePeriods'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import WeeklyGrid from '../components/timetable/WeeklyGrid'
import ScheduleEntryForm from '../components/forms/ScheduleEntryForm'
import ClassroomForm from '../components/forms/ClassroomForm'

export default function ClassroomSchedule() {
  const { data, deleteEntity, deleteEntry } = useData()
  const { user } = useAuth()
  const lookup = useLookup()
  const periods = usePeriods()
  const canManage = canManageAcademicData(user?.role)

  const [search, setSearch] = useState('')
  const [kind, setKind] = useState('')
  const [day, setDay] = useState(0)
  const [period, setPeriod] = useState(0)
  const [selectedRoomId, setSelectedRoomId] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingEntry, setEditingEntry] = useState(null)
  const [initialSlot, setInitialSlot] = useState({})
  const [roomFormOpen, setRoomFormOpen] = useState(false)
  const [editingRoom, setEditingRoom] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const rooms = useMemo(() => searchRooms(data?.rooms ?? [], search, kind), [data?.rooms, search, kind])
  const activeRoomId = selectedRoomId || rooms[0]?.id || ''
  const roomEntries = useMemo(
    () => (data?.scheduleEntries ?? []).filter((e) => e.roomId === activeRoomId),
    [data?.scheduleEntries, activeRoomId],
  )
  const freeCount = rooms.filter((r) => getRoomStatus(r, data?.scheduleEntries ?? [], day, period).status === 'libre').length
  const occupiedCount = rooms.length - freeCount

  const openAdd = (d = day, p = period) => {
    setEditingEntry(null)
    setInitialSlot({ roomId: activeRoomId, day: d, period: p })
    setFormOpen(true)
  }

  return (
    <>
      <PageHeader
        title="Grille Salles & Labos"
        subtitle="Occupation hebdomadaire des salles, amphithéâtres et laboratoires"
        search={search}
        onSearch={setSearch}
        actions={[
          <Button key="pdf" variant="outline" onClick={() => exportWeeklyGrid(roomEntries, data, `Occupation — ${lookup.room(activeRoomId)?.name ?? ''}`, 'occupation-salle.pdf')}><FileText size={13} /> PDF</Button>,
          <Button key="xls" variant="outline" onClick={() => exportExcelSchedule(roomEntries, data, 'occupation-salles.xlsx')}><FileSpreadsheet size={13} /> Excel</Button>,
          <Button key="csv" variant="export" onClick={() => { exportGoogleSitesCsv(roomEntries, data, 'occupation-salle.csv'); toast.success('Export CSV téléchargé.') }}><Download size={13} /> Google Sites</Button>,
          canManage && <Button key="add" onClick={() => { setEditingRoom(null); setRoomFormOpen(true) }}><Plus size={14} /> Nouvelle salle</Button>,
        ].filter(Boolean)}
      />

      <div className="space-y-4 p-4 sm:p-5">
        <div className="surface flex flex-wrap items-end justify-between gap-3 px-3.5 py-3">
          <div className="flex flex-wrap items-end gap-3">
            <label>
              <span className="label">Type de lieu</span>
              <select className="input w-36" value={kind} onChange={(e) => setKind(e.target.value)}>
                <option value="">Tous</option>
                {ROOM_KINDS.map((k) => <option key={k} value={k}>{k}</option>)}
              </select>
            </label>
            <label>
              <span className="label">Jour</span>
              <select className="input w-32" value={day} onChange={(e) => setDay(Number(e.target.value))}>
                {DAYS.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
              </select>
            </label>
            <label>
              <span className="label">Créneau</span>
              <select className="input w-40" value={period} onChange={(e) => setPeriod(Number(e.target.value))}>
                {periods.map((p) => <option key={p.id} value={p.id}>{p.code} · {p.label}</option>)}
              </select>
            </label>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-bold">
            <Badge tone="green">{freeCount} libres</Badge>
            <Badge tone="red">{occupiedCount} occupées</Badge>
          </div>
        </div>

        <section className="surface p-4">
          <div className="mb-3 flex items-center gap-2">
            <Building2 size={15} className="text-primary" />
            <h2 className="text-[13px] font-extrabold text-navy">Annuaire des salles & laboratoires</h2>
            <Badge tone="grey">{rooms.length}</Badge>
          </div>
          <div className="table-scroll overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr>
                  <th className="th-cell">Salle / Labo</th>
                  <th className="th-cell">Type</th>
                  <th className="th-cell">Capacité</th>
                  <th className="th-cell">Bâtiment</th>
                  <th className="th-cell">Équipements</th>
                  <th className="th-cell">Statut ({DAYS[day]?.label} {periods.find((p)=>p.id===Number(period))?.code})</th>
                  <th className="th-cell text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rooms.map((r) => {
                  const state = getRoomStatus(r, data?.scheduleEntries ?? [], day, period)
                  return (
                    <tr
                      key={r.id}
                      onClick={() => setSelectedRoomId(r.id)}
                      className={`cursor-pointer border-b border-line last:border-0 ${r.id === activeRoomId ? 'bg-primary-light/40' : 'hover:bg-canvas/70'}`}
                    >
                      <td className="px-3 py-2.5 text-[11px] font-bold text-navy">{r.name}</td>
                      <td className="px-3 py-2.5 text-[10px] text-[#59657a]">{r.kind}</td>
                      <td className="px-3 py-2.5 text-[10px] text-[#59657a]">{r.capacity} places</td>
                      <td className="px-3 py-2.5 text-[10px] text-muted">{r.building ?? '—'}</td>
                      <td className="max-w-[220px] truncate px-3 py-2.5 text-[10px] text-muted">{(r.equipment ?? []).join(', ') || '—'}</td>
                      <td className="px-3 py-2.5"><Badge tone={state.status === 'libre' ? 'green' : 'red'}>{state.status === 'libre' ? 'Libre' : 'Occupée'}</Badge></td>
                      <td className="px-3 py-2.5 text-right" onClick={(e) => e.stopPropagation()}>
                        {canManage && (
                          <>
                            <Button variant="light" className="px-2 py-1" onClick={() => { setEditingRoom(r); setRoomFormOpen(true) }}>Modifier</Button>
                            <Button variant="outline" className="ml-1.5 px-2 py-1 text-busy-accent" onClick={() => setDeleteTarget({ type: 'room', id: r.id, label: r.name })}>Supprimer</Button>
                          </>
                        )}
                      </td>
                    </tr>
                  )
                })}
                {rooms.length === 0 && <tr><td colSpan="7" className="py-8 text-center text-[11px] text-muted">Aucune salle trouvée.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>

        <div className="surface flex flex-wrap items-center justify-between gap-2 px-4 py-3">
          <div className="flex items-center gap-2">
            <Search size={14} className="text-primary" />
            <h2 className="text-[13px] font-extrabold text-navy">Occupation — {lookup.room(activeRoomId)?.name ?? 'Aucune salle'}</h2>
          </div>
          {canManage && <Button onClick={() => openAdd(day, period)}><Plus size={13} /> Affecter un cours</Button>}
        </div>

        <WeeklyGrid
          periods={periods}
          entries={roomEntries}
          lookup={lookup}
          onAdd={(d, p) => canManage ? openAdd(d, p) : undefined}
          onEntryClick={(entry) => {
            if (!canManage) return
            setEditingEntry(entry)
            setInitialSlot({})
            setFormOpen(true)
          }}
          readOnly={!canManage}
        />
      </div>

      <ScheduleEntryForm open={formOpen} onClose={() => setFormOpen(false)} entry={editingEntry} initial={initialSlot} />
      <ClassroomForm open={roomFormOpen} onClose={() => setRoomFormOpen(false)} room={editingRoom} />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={deleteTarget?.type === 'room' ? 'Supprimer cette salle ?' : 'Supprimer cette séance ?'}
        message="Cette action est définitive et mettra à jour les grilles associées."
        onConfirm={async () => {
          if (deleteTarget?.type === 'room') await deleteEntity('rooms', deleteTarget.id, deleteTarget.label)
          else await deleteEntry(deleteTarget.id, deleteTarget.label)
          setDeleteTarget(null)
        }}
        onClose={() => setDeleteTarget(null)}
      />
    </>
  )
}
