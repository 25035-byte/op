import React, { useMemo, useState } from 'react'
import { FileSpreadsheet, FileText, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { useData } from '../context/DataContext'
import { useAuth } from '../context/AuthContext'
import { useLookup } from '../hooks/useLookup'
import { canManageAcademicData } from '../services/authService'
import { exportToExcel, exportToPDF } from '../utils/exportUtils'
import { FEATURED_SPECIALTIES } from '../constants/academic'
import { searchIncludes } from '../utils/searchUtils'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import CourseForm from '../components/forms/CourseForm'

export default function Courses() {
  const { data, deleteEntity } = useData()
  const { user } = useAuth()
  const lookup = useLookup()
  const canManage = canManageAcademicData(user?.role)

  const [search, setSearch] = useState('')
  const [specialtyCode, setSpecialtyCode] = useState('')
  const [levelCode, setLevelCode] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingCourse, setEditingCourse] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const courses = useMemo(() => {
    const term = search.trim()
    return (data?.courses ?? []).filter((c) =>
      (!specialtyCode || c.specialtyCode === specialtyCode) &&
      (!levelCode || c.levelCode === levelCode) &&
      (!term || searchIncludes(`${c.code} ${c.name} ${c.specialtyCode ?? ''} ${c.levelCode ?? ''} ${lookup.teacherName(c.teacherId)}`, term)),
    )
  }, [data?.courses, search, specialtyCode, levelCode, lookup])

  const rows = courses.map((c) => [c.code, c.name, c.credits, c.levelCode, c.specialtyCode, lookup.teacherName(c.teacherId), c.sessionType])
  const columns = ['Code', 'Intitulé', 'Crédits', 'Niveau', 'Filière', 'Enseignant', 'Type']

  return (
    <>
      <PageHeader
        title="Matières"
        subtitle="Catalogue des cours, crédits, niveaux, filières et enseignants assignés"
        search={search}
        onSearch={setSearch}
        actions={[
          <Button key="pdf" variant="outline" onClick={() => exportToPDF('Catalogue des matières', columns, rows, 'matieres.pdf')}><FileText size={13} /> PDF</Button>,
          <Button key="xls" variant="outline" onClick={() => exportToExcel(columns, rows, 'matieres.xlsx', 'Matières')}><FileSpreadsheet size={13} /> Excel</Button>,
          canManage && <Button key="add" onClick={() => { setEditingCourse(null); setFormOpen(true) }}><Plus size={14} /> Nouvelle matière</Button>,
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
          <Badge tone="purple">{courses.length} matière{courses.length > 1 ? 's' : ''}</Badge>
        </div>

        <section className="surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[11px]">
              <thead className="bg-canvas text-[10px] font-bold uppercase tracking-wide text-muted">
                <tr>{columns.map((c) => <th key={c} className="th-cell">{c}</th>)}{canManage && <th className="th-cell text-right">Actions</th>}</tr>
              </thead>
              <tbody className="divide-y divide-line">
                {courses.map((c) => (
                  <tr key={c.id} className="hover:bg-canvas/60">
                    <td className="px-3 py-2.5 font-bold text-primary">{c.code}</td>
                    <td className="px-3 py-2.5 font-semibold text-ink">{c.name}</td>
                    <td className="px-3 py-2.5">{c.credits}</td>
                    <td className="px-3 py-2.5">{c.levelCode}</td>
                    <td className="px-3 py-2.5"><Badge tone="purple">{c.specialtyCode}</Badge></td>
                    <td className="px-3 py-2.5">{lookup.teacherName(c.teacherId)}</td>
                    <td className="px-3 py-2.5">{c.sessionType}</td>
                    {canManage && (
                      <td className="px-3 py-2.5 text-right whitespace-nowrap">
                        <Button variant="light" className="px-2 py-1" onClick={() => { setEditingCourse(c); setFormOpen(true) }}>Modifier</Button>
                        <Button variant="outline" className="ml-1.5 px-2 py-1 text-busy-accent" onClick={() => setDeleteTarget(c)}>Supprimer</Button>
                      </td>
                    )}
                  </tr>
                ))}
                {courses.length === 0 && <tr><td colSpan={canManage ? 8 : 7} className="py-8 text-center text-[11px] text-muted">Aucune matière trouvée.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <CourseForm open={formOpen} onClose={() => setFormOpen(false)} course={editingCourse} />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Supprimer cette matière ?"
        message={`« ${deleteTarget?.code ?? ''} – ${deleteTarget?.name ?? ''} » sera retirée du catalogue.`}
        onConfirm={async () => {
          const refs = (data?.scheduleEntries ?? []).filter((e) => e.courseId === deleteTarget?.id).length
          if (refs > 0) toast.error(`Suppression bloquée : ${refs} séance(s) utilisent cette matière.`)
          else await deleteEntity('courses', deleteTarget.id, `${deleteTarget.code} – ${deleteTarget.name}`)
          setDeleteTarget(null)
        }}
        onClose={() => setDeleteTarget(null)}
      />
    </>
  )
}
