import React, { useMemo, useState } from 'react'
import { FileSpreadsheet, FileText, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { useData } from '../context/DataContext'
import { useAuth } from '../context/AuthContext'
import { usePeriods } from '../hooks/usePeriods'
import { canManageAcademicData } from '../services/authService'
import { exportToExcel, exportToPDF } from '../utils/exportUtils'
import { searchIncludes } from '../utils/searchUtils'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import PeriodForm from '../components/forms/PeriodForm'

export default function Plages() {
  const { data, deleteEntity } = useData()
  const { user } = useAuth()
  const periods = usePeriods()
  const canManage = canManageAcademicData(user?.role)

  const [search, setSearch] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingPeriod, setEditingPeriod] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const filtered = useMemo(() => {
    const term = search.trim()
    return periods.filter((p) => !term || searchIncludes(`${p.code} ${p.label} ${p.start} ${p.end}`, term))
  }, [periods, search])

  const columns = ['Code', 'Plage horaire', 'Début', 'Fin', 'Séances']
  const rows = filtered.map((p) => [
    p.code, p.label, p.start, p.end,
    (data?.scheduleEntries ?? []).filter((e) => Number(e.period) === Number(p.id)).length,
  ])

  return (
    <>
      <PageHeader
        title="Plages horaires"
        subtitle="Créneaux de la journée (P1–P5 et suivants), horaires et occupation"
        search={search}
        onSearch={setSearch}
        actions={[
          <Button key="pdf" variant="outline" onClick={() => exportToPDF('Plages horaires', columns, rows, 'plages.pdf')}><FileText size={13} /> PDF</Button>,
          <Button key="xls" variant="outline" onClick={() => exportToExcel(columns, rows, 'plages.xlsx', 'Plages')}><FileSpreadsheet size={13} /> Excel</Button>,
          canManage && <Button key="add" onClick={() => { setEditingPeriod(null); setFormOpen(true) }}><Plus size={14} /> Nouvelle plage</Button>,
        ].filter(Boolean)}
      />

      <div className="space-y-4 p-4 sm:p-5">
        <div className="surface flex items-end justify-between gap-3 px-3.5 py-3">
          <p className="text-[11px] text-muted">Les horaires définis ici sont utilisés par l’emploi du temps, les formulaires et les exports.</p>
          <Badge tone="purple">{filtered.length} plage{filtered.length > 1 ? 's' : ''}</Badge>
        </div>

        <section className="surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[11px]">
              <thead className="bg-canvas text-[10px] font-bold uppercase tracking-wide text-muted">
                <tr>{columns.map((c) => <th key={c} className="th-cell">{c}</th>)}{canManage && <th className="th-cell text-right">Actions</th>}</tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-canvas/60">
                    <td className="px-3 py-2.5 font-bold text-primary">{p.code}</td>
                    <td className="px-3 py-2.5 font-semibold text-ink">{p.label}</td>
                    <td className="px-3 py-2.5">{p.start}</td>
                    <td className="px-3 py-2.5">{p.end}</td>
                    <td className="px-3 py-2.5">{(data?.scheduleEntries ?? []).filter((e) => Number(e.period) === Number(p.id)).length}</td>
                    {canManage && (
                      <td className="px-3 py-2.5 text-right whitespace-nowrap">
                        <Button variant="light" className="px-2 py-1" onClick={() => { setEditingPeriod(p); setFormOpen(true) }}>Modifier</Button>
                        <Button variant="outline" className="ml-1.5 px-2 py-1 text-busy-accent" onClick={() => setDeleteTarget(p)}>Supprimer</Button>
                      </td>
                    )}
                  </tr>
                ))}
                {filtered.length === 0 && <tr><td colSpan={canManage ? 6 : 5} className="py-8 text-center text-[11px] text-muted">Aucune plage trouvée.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <PeriodForm open={formOpen} onClose={() => setFormOpen(false)} period={editingPeriod} />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Supprimer cette plage horaire ?"
        message={`« ${deleteTarget?.code ?? ''} · ${deleteTarget?.label ?? ''} » sera retirée des créneaux.`}
        onConfirm={async () => {
          const refs = (data?.scheduleEntries ?? []).filter((e) => Number(e.period) === Number(deleteTarget?.id)).length
          if (refs > 0) toast.error(`Suppression bloquée : ${refs} séance(s) utilisent cette plage.`)
          else {
            const current = (data?.periods ?? []).find((p) => Number(p.id) === Number(deleteTarget?.id))
            await deleteEntity('periods', current?.id ?? deleteTarget.id, `${deleteTarget.code} · ${deleteTarget.label}`)
          }
          setDeleteTarget(null)
        }}
        onClose={() => setDeleteTarget(null)}
      />
    </>
  )
}
