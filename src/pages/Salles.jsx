import React, { useMemo, useState } from 'react'
import { FileSpreadsheet, FileText, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { useData } from '../context/DataContext'
import { useAuth } from '../context/AuthContext'
import { canManageAcademicData } from '../services/authService'
import { exportToExcel, exportToPDF } from '../utils/exportUtils'
import { ROOM_KINDS } from '../constants/academic'
import { searchIncludes } from '../utils/searchUtils'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import ClassroomForm from '../components/forms/ClassroomForm'

export default function Salles() {
  const { data, deleteEntity } = useData()
  const { user } = useAuth()
  const canManage = canManageAcademicData(user?.role)

  const [search, setSearch] = useState('')
  const [kind, setKind] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingRoom, setEditingRoom] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const rooms = useMemo(() => {
    const term = search.trim()
    return (data?.rooms ?? []).filter((r) =>
      (!kind || r.kind === kind) &&
      (!term || searchIncludes(`${r.code ?? ''} ${r.name ?? ''} ${r.building ?? ''} ${r.kind ?? ''} ${(r.equipment ?? []).join(' ')}`, term)),
    )
  }, [data?.rooms, search, kind])

  const columns = ['Code', 'Nom', 'Type', 'Capacité', 'Bâtiment', 'Équipements', 'Séances']
  const rows = rooms.map((r) => [
    r.code ?? '—', r.name ?? '—', r.kind ?? '—', r.capacity ?? '—', r.building ?? '—',
    (r.equipment ?? []).join(', ') || '—',
    (data?.scheduleEntries ?? []).filter((e) => e.roomId === r.id).length,
  ])

  return (
    <>
      <PageHeader
        title="Salles & Labos"
        subtitle="Salles de cours, amphithéâtres et laboratoires, capacités et équipements"
        search={search}
        onSearch={setSearch}
        actions={[
          <Button key="pdf" variant="outline" onClick={() => exportToPDF('Liste des salles et labos', columns, rows, 'salles.pdf')}><FileText size={13} /> PDF</Button>,
          <Button key="xls" variant="outline" onClick={() => exportToExcel(columns, rows, 'salles.xlsx', 'Salles')}><FileSpreadsheet size={13} /> Excel</Button>,
          canManage && <Button key="add" onClick={() => { setEditingRoom(null); setFormOpen(true) }}><Plus size={14} /> Nouvelle salle</Button>,
        ].filter(Boolean)}
      />

      <div className="space-y-4 p-4 sm:p-5">
        <div className="surface flex flex-wrap items-end justify-between gap-3 px-3.5 py-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {['', ...ROOM_KINDS].map((k) => (
              <button
                key={k || 'all'}
                type="button"
                onClick={() => setKind(k)}
                className={`rounded-full border px-2.5 py-1 text-[10px] font-bold transition ${
                  kind === k
                    ? 'border-primary bg-primary text-white'
                    : 'border-line bg-white text-[#59657a] hover:border-primary/40 hover:text-primary'
                }`}
              >
                {k || 'Tous'}
              </button>
            ))}
          </div>
          <Badge tone="purple">{rooms.length} lieu{rooms.length > 1 ? 'x' : ''}</Badge>
        </div>

        <section className="surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[11px]">
              <thead className="bg-canvas text-[10px] font-bold uppercase tracking-wide text-muted">
                <tr>{columns.map((c) => <th key={c} className="th-cell">{c}</th>)}{canManage && <th className="th-cell text-right">Actions</th>}</tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rooms.map((r) => (
                  <tr key={r.id} className="hover:bg-canvas/60">
                    <td className="px-3 py-2.5 font-bold text-primary">{r.code ?? '—'}</td>
                    <td className="px-3 py-2.5 font-semibold text-ink">{r.name ?? '—'}</td>
                    <td className="px-3 py-2.5"><Badge tone="purple">{r.kind ?? '—'}</Badge></td>
                    <td className="px-3 py-2.5">{r.capacity ?? '—'}</td>
                    <td className="px-3 py-2.5">{r.building ?? '—'}</td>
                    <td className="px-3 py-2.5">{(r.equipment ?? []).join(', ') || '—'}</td>
                    <td className="px-3 py-2.5">{(data?.scheduleEntries ?? []).filter((e) => e.roomId === r.id).length}</td>
                    {canManage && (
                      <td className="px-3 py-2.5 text-right whitespace-nowrap">
                        <Button variant="light" className="px-2 py-1" onClick={() => { setEditingRoom(r); setFormOpen(true) }}>Modifier</Button>
                        <Button variant="outline" className="ml-1.5 px-2 py-1 text-busy-accent" onClick={() => setDeleteTarget(r)}>Supprimer</Button>
                      </td>
                    )}
                  </tr>
                ))}
                {rooms.length === 0 && <tr><td colSpan={canManage ? 8 : 7} className="py-8 text-center text-[11px] text-muted">Aucune salle trouvée.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <ClassroomForm open={formOpen} onClose={() => setFormOpen(false)} room={editingRoom} />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Supprimer cette salle ?"
        message={`« ${deleteTarget?.name ?? ''} » sera retirée de l’annuaire des salles.`}
        onConfirm={async () => {
          const refs = (data?.scheduleEntries ?? []).filter((e) => e.roomId === deleteTarget?.id).length
          if (refs > 0) toast.error(`Suppression bloquée : ${refs} séance(s) utilisent cette salle.`)
          else await deleteEntity('rooms', deleteTarget.id, deleteTarget.name)
          setDeleteTarget(null)
        }}
        onClose={() => setDeleteTarget(null)}
      />
    </>
  )
}
