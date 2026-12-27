import React, { useMemo, useState } from 'react'
import { FileSpreadsheet, FileText, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { useData } from '../context/DataContext'
import { useAuth } from '../context/AuthContext'
import { canManageAcademicData } from '../services/authService'
import { getTeacherHours } from '../services/teacherService'
import { exportToExcel, exportToPDF } from '../utils/exportUtils'
import { FEATURED_SPECIALTIES } from '../constants/academic'
import { searchIncludes } from '../utils/searchUtils'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import TeacherForm from '../components/forms/TeacherForm'

export default function Enseignants() {
  const { data, deleteEntity } = useData()
  const { user } = useAuth()
  const canManage = canManageAcademicData(user?.role)

  const [search, setSearch] = useState('')
  const [specialtyCode, setSpecialtyCode] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingTeacher, setEditingTeacher] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const teachers = useMemo(() => {
    const term = search.trim()
    return (data?.teachers ?? []).filter((t) =>
      (!specialtyCode || t.specialtyCode === specialtyCode) &&
      (!term || searchIncludes(`${t.firstName} ${t.lastName} ${t.email ?? ''} ${t.phone ?? ''} ${t.specialtyCode ?? ''}`, term)),
    )
  }, [data?.teachers, search, specialtyCode])

  const columns = ['Nom', 'Email', 'Téléphone', 'Filière', 'Charge / Max', 'Séances']
  const rows = teachers.map((t) => [
    `${t.firstName} ${t.lastName}`, t.email ?? '—', t.phone ?? '—', t.specialtyCode ?? '—',
    `${getTeacherHours(data?.scheduleEntries ?? [], t.id)} h / ${t.maxHours ?? 20} h`,
    (data?.scheduleEntries ?? []).filter((e) => e.teacherId === t.id).length,
  ])

  return (
    <>
      <PageHeader
        title="Enseignants"
        subtitle="Corps enseignant, filières, coordonnées et charge horaire hebdomadaire"
        search={search}
        onSearch={setSearch}
        actions={[
          <Button key="pdf" variant="outline" onClick={() => exportToPDF('Liste des enseignants', columns, rows, 'enseignants.pdf')}><FileText size={13} /> PDF</Button>,
          <Button key="xls" variant="outline" onClick={() => exportToExcel(columns, rows, 'enseignants.xlsx', 'Enseignants')}><FileSpreadsheet size={13} /> Excel</Button>,
          canManage && <Button key="add" onClick={() => { setEditingTeacher(null); setFormOpen(true) }}><Plus size={14} /> Nouvel enseignant</Button>,
        ].filter(Boolean)}
      />

      <div className="space-y-4 p-4 sm:p-5">
        <div className="surface flex flex-wrap items-end justify-between gap-3 px-3.5 py-3">
          <div className="flex flex-wrap items-center gap-1.5">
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
          <Badge tone="purple">{teachers.length} enseignant{teachers.length > 1 ? 's' : ''}</Badge>
        </div>

        <section className="surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[11px]">
              <thead className="bg-canvas text-[10px] font-bold uppercase tracking-wide text-muted">
                <tr>{columns.map((c) => <th key={c} className="th-cell">{c}</th>)}{canManage && <th className="th-cell text-right">Actions</th>}</tr>
              </thead>
              <tbody className="divide-y divide-line">
                {teachers.map((t) => {
                  const hours = getTeacherHours(data?.scheduleEntries ?? [], t.id)
                  return (
                    <tr key={t.id} className="hover:bg-canvas/60">
                      <td className="px-3 py-2.5 font-semibold text-ink">{t.firstName} {t.lastName}</td>
                      <td className="px-3 py-2.5">{t.email ?? '—'}</td>
                      <td className="px-3 py-2.5">{t.phone ?? '—'}</td>
                      <td className="px-3 py-2.5"><Badge tone="purple">{t.specialtyCode ?? '—'}</Badge></td>
                      <td className="px-3 py-2.5"><span className={hours > (t.maxHours ?? 20) ? 'font-bold text-busy-accent' : ''}>{hours} h / {t.maxHours ?? 20} h</span></td>
                      <td className="px-3 py-2.5">{(data?.scheduleEntries ?? []).filter((e) => e.teacherId === t.id).length}</td>
                      {canManage && (
                        <td className="px-3 py-2.5 text-right whitespace-nowrap">
                          <Button variant="light" className="px-2 py-1" onClick={() => { setEditingTeacher(t); setFormOpen(true) }}>Modifier</Button>
                          <Button variant="outline" className="ml-1.5 px-2 py-1 text-busy-accent" onClick={() => setDeleteTarget(t)}>Supprimer</Button>
                        </td>
                      )}
                    </tr>
                  )
                })}
                {teachers.length === 0 && <tr><td colSpan={canManage ? 7 : 6} className="py-8 text-center text-[11px] text-muted">Aucun enseignant trouvé.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <TeacherForm open={formOpen} onClose={() => setFormOpen(false)} teacher={editingTeacher} />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Supprimer cet enseignant ?"
        message={`« ${deleteTarget?.firstName ?? ''} ${deleteTarget?.lastName ?? ''} » sera retiré de l’annuaire.`}
        onConfirm={async () => {
          const refs = (data?.scheduleEntries ?? []).filter((e) => e.teacherId === deleteTarget?.id).length
          if (refs > 0) toast.error(`Suppression bloquée : ${refs} séance(s) sont attribuées à cet enseignant.`)
          else await deleteEntity('teachers', deleteTarget.id, `${deleteTarget.firstName} ${deleteTarget.lastName}`)
          setDeleteTarget(null)
        }}
        onClose={() => setDeleteTarget(null)}
      />
    </>
  )
}
