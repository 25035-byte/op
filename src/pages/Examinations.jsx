import React, { useMemo, useState } from 'react'
import { CalendarDays, Download, FileSpreadsheet, FileText, Plus } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'
import { toast } from 'sonner'
import { useData } from '../context/DataContext'
import { useAuth } from '../context/AuthContext'
import { useLookup } from '../hooks/useLookup'
import { canManageAcademicData } from '../services/authService'
import { FEATURED_SPECIALTIES } from '../constants/academic'
import { usePeriods } from '../hooks/usePeriods'
import { searchIncludes } from '../utils/searchUtils'
import { exportToExcel, exportToICS, exportToPDF } from '../utils/exportUtils'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import ExamForm from '../components/forms/ExamForm'

export default function Examinations() {
  const { data, deleteExam } = useData()
  const { user } = useAuth()
  const lookup = useLookup()
  const periods = usePeriods()
  const canManage = canManageAcademicData(user?.role)

  const [levelCode, setLevelCode] = useState('')
  const [specialtyCode, setSpecialtyCode] = useState('')
  const [type, setType] = useState('')
  const [search, setSearch] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingExam, setEditingExam] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const filtered = useMemo(() => {
    const term = search.trim()
    return (data?.examinations ?? [])
      .filter((e) =>
        (!levelCode || e.levelCode === levelCode) &&
        (!specialtyCode || e.specialtyCode === specialtyCode) &&
        (!type || e.type === type),
      )
      .filter((e) => !term || searchIncludes(`${e.title} ${lookup.courseLabel(e.courseId)} ${lookup.group(e.groupId)?.name ?? ''} ${lookup.room(e.roomId)?.name ?? ''} ${lookup.teacherName(e.teacherId)}`, term))
      .sort((a, b) => `${a.examDate}-${a.period}`.localeCompare(`${b.examDate}-${b.period}`))
  }, [data?.examinations, levelCode, specialtyCode, type, search, lookup])

  const rows = filtered.map((e) => [
    format(parseISO(e.examDate), 'dd/MM/yyyy', { locale: fr }),
    `${periods.find((p) => p.id === Number(e.period))?.code ?? ''} · ${periods.find((p) => p.id === Number(e.period))?.label ?? ''}`,
    e.title,
    `${e.levelCode} ${e.specialtyCode}`,
    lookup.group(e.groupId)?.name ?? '—',
    lookup.teacherName(e.teacherId),
    e.supervisorId ? lookup.teacherName(e.supervisorId) : '—',
    lookup.room(e.roomId)?.name ?? '—',
    e.type,
  ])

  return (
    <>
      <PageHeader
        title="Emploi des Examens"
        subtitle="Calendrier des partiels, examens finaux et rattrapages avec affectation des salles et surveillants"
        search={search}
        onSearch={setSearch}
        actions={[
          <Button key="pdf" variant="outline" onClick={() => exportToPDF('Planning des examens', ['Date', 'Créneau', 'Examen', 'Niveau', 'Groupe', 'Responsable', 'Surveillant', 'Salle', 'Type'], rows, 'emploi-examens.pdf')}><FileText size={13} /> PDF</Button>,
          <Button key="xls" variant="outline" onClick={() => exportToExcel(['Date', 'Créneau', 'Examen', 'Niveau', 'Groupe', 'Responsable', 'Surveillant', 'Salle', 'Type'], rows, 'emploi-examens.xlsx', 'Examens')}><FileSpreadsheet size={13} /> Excel</Button>,
          <Button key="ics" variant="export" onClick={() => { exportToICS(filtered.map((e) => { const p = periods.find((x)=>x.id===Number(e.period)); return { id: e.id, title: e.title, date: e.examDate, startTime: p?.start, endTime: p?.end, location: lookup.room(e.roomId)?.name } }), 'examens.ics'); toast.success('Calendrier ICS téléchargé.') }}><Download size={13} /> Calendrier</Button>,
          canManage && <Button key="add" onClick={() => { setEditingExam(null); setFormOpen(true) }}><Plus size={14} /> Nouvel examen</Button>,
        ].filter(Boolean)}
      />

      <div className="space-y-4 p-4 sm:p-5">
        <div className="surface flex flex-wrap items-end gap-3 px-3.5 py-3">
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
          <label><span className="label">Type</span>
            <select className="input w-36" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="">Tous</option>{['Partiel', 'Final', 'Rattrapage'].map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>
          <Badge tone="purple" className="ml-auto">{filtered.length} examen{filtered.length > 1 ? 's' : ''}</Badge>
        </div>

        <div className="flex flex-wrap items-center gap-2 px-0.5">
          <span className="text-[10px] font-bold text-muted">Filières :</span>
          {['', ...FEATURED_SPECIALTIES].map((code) => (
            <button
              key={code || 'all'}
              type="button"
              onClick={() => setSpecialtyCode(code)}
              className={`rounded-full border px-3 py-1 text-[10px] font-bold transition ${
                specialtyCode === code
                  ? 'border-primary bg-primary text-white'
                  : 'border-line bg-white text-[#59657a] hover:border-primary/40 hover:text-primary'
              }`}
            >
              {code || 'Toutes'}
            </button>
          ))}
        </div>

        <section className="surface p-4">
          <div className="mb-3 flex items-center gap-2">
            <CalendarDays size={15} className="text-primary" />
            <h2 className="text-[13px] font-extrabold text-navy">Calendrier des examens</h2>
          </div>
          <div className="table-scroll overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead>
                <tr>
                  <th className="th-cell">Date</th>
                  <th className="th-cell">Créneau</th>
                  <th className="th-cell">Examen / Matière</th>
                  <th className="th-cell">Niveau · Filière</th>
                  <th className="th-cell">Groupe</th>
                  <th className="th-cell">Responsable / Surveillant</th>
                  <th className="th-cell">Salle</th>
                  <th className="th-cell">Type</th>
                  <th className="th-cell text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((e) => (
                  <tr key={e.id} className="border-b border-line last:border-0 hover:bg-canvas/70">
                    <td className="px-3 py-2.5 text-[10px] font-bold text-navy">{format(parseISO(e.examDate), 'dd/MM/yyyy', { locale: fr })}</td>
                    <td className="px-3 py-2.5 text-[10px] text-[#59657a]">{periods.find((p) => p.id === Number(e.period))?.code} · {periods.find((p) => p.id === Number(e.period))?.label}</td>
                    <td className="px-3 py-2.5">
                      <p className="text-[10px] font-extrabold text-navy">{e.title}</p>
                      <p className="text-[9px] text-muted">{lookup.courseLabel(e.courseId)}</p>
                    </td>
                    <td className="px-3 py-2.5 text-[10px] text-[#59657a]">{e.levelCode} · {e.specialtyCode}</td>
                    <td className="px-3 py-2.5 text-[10px] text-[#59657a]">{lookup.group(e.groupId)?.name ?? '—'}</td>
                    <td className="px-3 py-2.5 text-[10px] text-[#59657a]">{lookup.teacherName(e.teacherId)}{e.supervisorId ? ` / ${lookup.teacherName(e.supervisorId)}` : ''}</td>
                    <td className="px-3 py-2.5 text-[10px] text-[#59657a]">{lookup.room(e.roomId)?.name ?? '—'}</td>
                    <td className="px-3 py-2.5"><Badge tone={e.type === 'Final' ? 'purple' : e.type === 'Rattrapage' ? 'amber' : 'grey'}>{e.type}</Badge></td>
                    <td className="px-3 py-2.5 text-right">
                      {canManage && (
                        <>
                          <Button variant="light" className="px-2 py-1" onClick={() => { setEditingExam(e); setFormOpen(true) }}>Modifier</Button>
                          <Button variant="outline" className="ml-1.5 px-2 py-1 text-busy-accent" onClick={() => setDeleteTarget(e)}>Supprimer</Button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && <tr><td colSpan="9" className="py-8 text-center text-[11px] text-muted">Aucun examen planifié pour ces filtres.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <ExamForm open={formOpen} onClose={() => setFormOpen(false)} exam={editingExam} />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Supprimer cet examen ?"
        message={`« ${deleteTarget?.title ?? ''} » sera retiré du calendrier des examens.`}
        onConfirm={async () => { await deleteExam(deleteTarget.id, deleteTarget.title); setDeleteTarget(null) }}
        onClose={() => setDeleteTarget(null)}
      />
    </>
  )
}
