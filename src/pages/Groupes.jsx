import React, { useMemo, useState } from 'react'
import { FileSpreadsheet, FileText, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { useData } from '../context/DataContext'
import { useAuth } from '../context/AuthContext'
import { canManageAcademicData } from '../services/authService'
import { exportToExcel, exportToPDF } from '../utils/exportUtils'
import { FEATURED_SPECIALTIES } from '../constants/academic'
import { searchIncludes } from '../utils/searchUtils'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import GroupForm from '../components/forms/GroupForm'

export default function Groupes() {
  const { data, deleteEntity } = useData()
  const { user } = useAuth()
  const canManage = canManageAcademicData(user?.role)

  const [search, setSearch] = useState('')
  const [specialtyCode, setSpecialtyCode] = useState('')
  const [levelCode, setLevelCode] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingGroup, setEditingGroup] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const groups = useMemo(() => {
    const term = search.trim()
    return (data?.groups ?? []).filter((g) =>
      (!specialtyCode || g.specialtyCode === specialtyCode) &&
      (!levelCode || g.levelCode === levelCode) &&
      (!term || searchIncludes(`${g.code} ${g.name} ${g.specialtyCode ?? ''} ${g.levelCode ?? ''} ${g.semester ?? ''}`, term)),
    )
  }, [data?.groups, search, specialtyCode, levelCode])

  const columns = ['Code', 'Nom', 'Niveau', 'Filière', 'Semestre', 'Effectif', 'Séances']
  const rows = groups.map((g) => [
    g.code, g.name, g.levelCode, g.specialtyCode, g.semester ?? '—', g.size ?? '—',
    (data?.scheduleEntries ?? []).filter((e) => e.groupId === g.id).length,
  ])

  return (
    <>
      <PageHeader
        title="Groupes"
        subtitle="Groupes de TD/TP, niveaux, filières, semestres et effectifs"
        search={search}
        onSearch={setSearch}
        actions={[
          <Button key="pdf" variant="outline" onClick={() => exportToPDF('Liste des groupes', columns, rows, 'groupes.pdf')}><FileText size={13} /> PDF</Button>,
          <Button key="xls" variant="outline" onClick={() => exportToExcel(columns, rows, 'groupes.xlsx', 'Groupes')}><FileSpreadsheet size={13} /> Excel</Button>,
          canManage && <Button key="add" onClick={() => { setEditingGroup(null); setFormOpen(true) }}><Plus size={14} /> Nouveau groupe</Button>,
        ].filter(Boolean)}
      />

      <div className="space-y-4 p-4 sm:p-5">
        <div className="surface flex flex-wrap items-end justify-between gap-3 px-3.5 py-3">
          <div className="flex flex-wrap items-end gap-3">
            <label><span className="label">Niveau</span>
              <select className="input w-32" value={levelCode} onChange={(e) => setLevelCode(e.target.value)}>
                <option value="">Tous</option>{(data?.levels ?? []).map((l) => <option key={l.id} value={l.code}>{l.code}</option>)}
              </select>
            </label>
            <label><span className="label">Filière</span>
              <select className="input w-36" value={specialtyCode} onChange={(e) => setSpecialtyCode(e.target.value)}>
                <option value="">Toutes</option>{(data?.specialties ?? []).map((s) => <option key={s.id} value={s.code}>{s.code}</option>)}
              </select>
            </label>
            <div className="flex flex-wrap items-center gap-1.5 pb-0.5">
              {['', ...FEATURED_SPECIALTIES].map((code) => (
                <button
                  key={code || 'all'}
                  type="button"
                  onClick={() => setSpecialtyCode(code)}
                  className={`rounded-full border px-2.5 py-1 text-[10px] font-bold transition ${
                    specialtyCode === code
                      ? 'border-primary bg-primary text-white'
                      : 'border-line bg-white text-[#59657a] hover:border-primary/40 hover:text-primary'
                  }`}
                >
                  {code || 'Toutes'}
                </button>
              ))}
            </div>
          </div>
          <Badge tone="purple">{groups.length} groupe{groups.length > 1 ? 's' : ''}</Badge>
        </div>

        <section className="surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[11px]">
              <thead className="bg-canvas text-[10px] font-bold uppercase tracking-wide text-muted">
                <tr>{columns.map((c) => <th key={c} className="th-cell">{c}</th>)}{canManage && <th className="th-cell text-right">Actions</th>}</tr>
              </thead>
              <tbody className="divide-y divide-line">
                {groups.map((g) => (
                  <tr key={g.id} className="hover:bg-canvas/60">
                    <td className="px-3 py-2.5 font-bold text-primary">{g.code}</td>
                    <td className="px-3 py-2.5 font-semibold text-ink">{g.name}</td>
                    <td className="px-3 py-2.5">{g.levelCode}</td>
                    <td className="px-3 py-2.5"><Badge tone="purple">{g.specialtyCode}</Badge></td>
                    <td className="px-3 py-2.5">{g.semester ?? '—'}</td>
                    <td className="px-3 py-2.5">{g.size ?? '—'}</td>
                    <td className="px-3 py-2.5">{(data?.scheduleEntries ?? []).filter((e) => e.groupId === g.id).length}</td>
                    {canManage && (
                      <td className="px-3 py-2.5 text-right whitespace-nowrap">
                        <Button variant="light" className="px-2 py-1" onClick={() => { setEditingGroup(g); setFormOpen(true) }}>Modifier</Button>
                        <Button variant="outline" className="ml-1.5 px-2 py-1 text-busy-accent" onClick={() => setDeleteTarget(g)}>Supprimer</Button>
                      </td>
                    )}
                  </tr>
                ))}
                {groups.length === 0 && <tr><td colSpan={canManage ? 8 : 7} className="py-8 text-center text-[11px] text-muted">Aucun groupe trouvé.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <GroupForm open={formOpen} onClose={() => setFormOpen(false)} group={editingGroup} />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Supprimer ce groupe ?"
        message={`« ${deleteTarget?.name ?? ''} » sera retiré de l’annuaire des groupes.`}
        onConfirm={async () => {
          const refs = (data?.scheduleEntries ?? []).filter((e) => e.groupId === deleteTarget?.id).length
          if (refs > 0) toast.error(`Suppression bloquée : ${refs} séance(s) utilisent ce groupe.`)
          else await deleteEntity('groups', deleteTarget.id, deleteTarget.name)
          setDeleteTarget(null)
        }}
        onClose={() => setDeleteTarget(null)}
      />
    </>
  )
}
