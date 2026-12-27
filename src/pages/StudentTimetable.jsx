import React, { useMemo, useState } from 'react'
import { Download, FileSpreadsheet, FileText, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { useData } from '../context/DataContext'
import { useAuth } from '../context/AuthContext'
import { useLookup } from '../hooks/useLookup'
import { usePeriods } from '../hooks/usePeriods'
import { canManageAcademicData } from '../services/authService'
import { exportExcelSchedule, exportGoogleSitesCsv, exportWeeklyGrid } from '../utils/exportUtils'
import { DAYS, FEATURED_SPECIALTIES } from '../constants/academic'
import { normalizeSearch } from '../utils/searchUtils'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import ExportMenu from '../components/ui/ExportMenu'
import WeeklyGrid from '../components/timetable/WeeklyGrid'
import ScheduleEntryForm from '../components/forms/ScheduleEntryForm'

export default function StudentTimetable() {
  const { data, deleteEntry } = useData()
  const { user } = useAuth()
  const lookup = useLookup()
  const periods = usePeriods()
  const canManage = canManageAcademicData(user?.role)

  const [levelCode, setLevelCode] = useState('')
  const [specialtyCode, setSpecialtyCode] = useState('')
  const [semester, setSemester] = useState('')
  const [courseId, setCourseId] = useState('')
  const [groupId, setGroupId] = useState('')
  const [search, setSearch] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingEntry, setEditingEntry] = useState(null)
  const [initialSlot, setInitialSlot] = useState({})
  const [deleteTarget, setDeleteTarget] = useState(null)

  const groups = useMemo(() => (data?.groups ?? []).filter((g) =>
    (!levelCode || g.levelCode === levelCode) &&
    (!specialtyCode || g.specialtyCode === specialtyCode) &&
    (!semester || g.semester === semester),
  ), [data?.groups, levelCode, specialtyCode, semester])

  const semesters = useMemo(() =>
    [...new Set((data?.groups ?? []).map((g) => g.semester).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr', { numeric: true })),
  [data?.groups])

  const entries = useMemo(() => {
    const base = (data?.scheduleEntries ?? []).filter((e) =>
      (!courseId || e.courseId === courseId) &&
      (groupId ? e.groupId === groupId : groups.some((g) => g.id === e.groupId)),
    )
    const term = normalizeSearch(search.trim())
    if (!term) return base
    return base.filter((e) =>
      normalizeSearch(`${lookup.courseLabel(e.courseId)} ${lookup.teacherName(e.teacherId)} ${lookup.room(e.roomId)?.name ?? ''} ${lookup.group(e.groupId)?.name ?? ''} ${DAYS[e.day]?.label} ${periods.find((p) => p.id === Number(e.period))?.code ?? ''}`)
        .includes(term),
    )
  }, [data?.scheduleEntries, groupId, groups, courseId, search, lookup, periods])

  const openAdd = (day = 0, period = 0) => {
    const course = (data?.courses ?? []).find((c) => c.id === courseId) ??
      (data?.courses ?? []).find((c) => (!levelCode || c.levelCode === levelCode) && (!specialtyCode || c.specialtyCode === specialtyCode))
    setEditingEntry(null)
    setInitialSlot({ teacherId: course?.teacherId ?? '', courseId: course?.id ?? '', groupId: groupId || groups[0]?.id || '', levelCode, specialtyCode, day, period })
    setFormOpen(true)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    await deleteEntry(deleteTarget.id, `${lookup.courseLabel(deleteTarget.courseId)} · ${lookup.group(deleteTarget.groupId)?.name ?? ''}`)
    setDeleteTarget(null)
  }

  return (
    <>
      <PageHeader
        title="Emploi du temps"
        subtitle="Planning hebdomadaire par matière, groupe, niveau et filière"
        search={search}
        onSearch={setSearch}
        actions={[
          <ExportMenu key="export" items={[
            { key: 'pdf', label: 'PDF', icon: FileText, onClick: () => exportWeeklyGrid(entries, data, `Emploi du temps — ${lookup.group(groupId)?.name ?? 'Tous groupes'}`, 'emploi-etudiants.pdf') },
            { key: 'xls', label: 'Excel', icon: FileSpreadsheet, onClick: () => exportExcelSchedule(entries, data, 'emploi-etudiants.xlsx') },
            { key: 'csv', label: 'Google Sites', icon: Download, onClick: () => { exportGoogleSitesCsv(entries, data, 'emploi-etudiants.csv'); toast.success('Export CSV téléchargé.') } },
          ]} />,
          canManage && <Button key="add" onClick={() => openAdd()}><Plus size={14} /> Nouveau cours</Button>,
        ].filter(Boolean)}
      />

      <div className="space-y-4 p-4 sm:p-5">
        <div className="surface grid grid-cols-2 gap-3 px-3.5 py-3 sm:grid-cols-3 lg:grid-cols-6">
          <label>
            <span className="label">Niveau</span>
            <select className="input" value={levelCode} onChange={(e) => { setLevelCode(e.target.value); setGroupId('') }}>
              <option value="">Tous</option>
              {(data?.levels ?? []).map((l) => <option key={l.id} value={l.code}>{l.code} — {l.name}</option>)}
            </select>
          </label>
          <label>
            <span className="label">Spécialité</span>
            <select className="input" value={specialtyCode} onChange={(e) => { setSpecialtyCode(e.target.value); setGroupId('') }}>
              <option value="">Toutes</option>
              {(data?.specialties ?? []).map((s) => <option key={s.id} value={s.code}>{s.code}</option>)}
            </select>
          </label>
          <label>
            <span className="label">Semestre</span>
            <select className="input" value={semester} onChange={(e) => { setSemester(e.target.value); setGroupId('') }}>
              <option value="">Tous</option>
              {semesters.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
          <label>
            <span className="label">Matière</span>
            <select className="input" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
              <option value="">Toutes</option>
              {(data?.courses ?? []).map((c) => <option key={c.id} value={c.id}>{c.code} — {c.name}</option>)}
            </select>
          </label>
          <label>
            <span className="label">Groupe</span>
            <select className="input" value={groupId} onChange={(e) => setGroupId(e.target.value)}>
              <option value="">Tous les groupes</option>
              {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
          </label>
          <div className="flex items-end justify-end gap-2">
            <Badge tone="purple">{entries.length} séance{entries.length > 1 ? 's' : ''}</Badge>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 px-0.5">
          <span className="text-[10px] font-bold text-muted">Filières :</span>
          {['', ...FEATURED_SPECIALTIES].map((code) => (
            <button
              key={code || 'all'}
              type="button"
              onClick={() => { setSpecialtyCode(code); setGroupId('') }}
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

        <WeeklyGrid
          entries={entries}
          lookup={lookup}
          periods={periods}
          onAdd={(day, period) => canManage ? openAdd(day, period) : undefined}
          onEntryClick={(entry) => {
            if (!canManage) return
            setEditingEntry(entry)
            setInitialSlot({})
            setFormOpen(true)
          }}
          readOnly={!canManage}
        />

        <section className="surface p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[13px] font-extrabold text-navy">Détail des séances — {lookup.group(groupId)?.name ?? 'Tous groupes'}</h2>
            <span className="text-[10px] text-muted">Cliquez sur une ligne pour modifier</span>
          </div>
          <div className="table-scroll overflow-x-auto">
            <table className="w-full min-w-[720px] text-left">
              <thead>
                <tr>
                  <th className="th-cell">Jour / Créneau</th>
                  <th className="th-cell">Matière</th>
                  <th className="th-cell">Enseignant</th>
                  <th className="th-cell">Salle</th>
                  <th className="th-cell">Type</th>
                  <th className="th-cell text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((e) => (
                  <tr key={e.id} className="border-b border-line last:border-0 hover:bg-canvas/70">
                    <td className="px-3 py-2 text-[10px] font-bold text-ink">{DAYS[e.day]?.label} · {periods.find((p) => p.id === Number(e.period))?.code} ({periods.find((p) => p.id === Number(e.period))?.label})</td>
                    <td className="px-3 py-2 text-[10px] font-bold text-navy">{lookup.courseLabel(e.courseId)}</td>
                    <td className="px-3 py-2 text-[10px] text-[#59657a]">{lookup.teacherName(e.teacherId)}</td>
                    <td className="px-3 py-2 text-[10px] text-[#59657a]">{lookup.room(e.roomId)?.name}</td>
                    <td className="px-3 py-2"><Badge tone="purple">{e.sessionType}</Badge></td>
                    <td className="px-3 py-2 text-right">
                      {canManage && (
                        <>
                          <Button variant="light" className="px-2 py-1" onClick={() => { setEditingEntry(e); setInitialSlot({}); setFormOpen(true) }}>Modifier</Button>
                          <Button variant="outline" className="ml-1.5 px-2 py-1 text-busy-accent" onClick={() => setDeleteTarget(e)}>Supprimer</Button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
                {entries.length === 0 && <tr><td colSpan="6" className="py-8 text-center text-[11px] text-muted">Aucune séance pour ces filtres.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <ScheduleEntryForm open={formOpen} onClose={() => setFormOpen(false)} entry={editingEntry} initial={initialSlot} />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Supprimer cette séance ?"
        message="Le créneau sera libéré pour l’enseignant, la salle et le groupe."
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </>
  )
}
