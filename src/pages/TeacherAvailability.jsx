import React, { useMemo, useState } from 'react'
import { Download, FileSpreadsheet, FileText, Plus, UserPlus, Users } from 'lucide-react'
import { toast } from 'sonner'
import { useData } from '../context/DataContext'
import { useAuth } from '../context/AuthContext'
import { useLookup } from '../hooks/useLookup'
import { canManageAcademicData, canEditScheduleEntry } from '../services/authService'
import { getEntriesForTeacher, getTeacherHours } from '../services/teacherService'
import { searchScheduleEntries } from '../services/scheduleService'
import { exportExcelSchedule, exportGoogleSitesCsv, exportWeeklyGrid } from '../utils/exportUtils'
import { DAYS, FEATURED_SPECIALTIES } from '../constants/academic'
import { usePeriods } from '../hooks/usePeriods'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import Modal from '../components/ui/Modal'
import SearchInput from '../components/ui/SearchInput'
import WeeklyGrid from '../components/timetable/WeeklyGrid'
import ScheduleEntryForm from '../components/forms/ScheduleEntryForm'
import TeacherForm from '../components/forms/TeacherForm'

export default function TeacherAvailability() {
  const { data, deleteEntry } = useData()
  const { user } = useAuth()
  const lookup = useLookup()
  const periods = usePeriods()
  const [selectedTeacherId, setSelectedTeacherId] = useState('')
  const [search, setSearch] = useState('')
  const [directorySearch, setDirectorySearch] = useState('')
  const [specialtyCode, setSpecialtyCode] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingEntry, setEditingEntry] = useState(null)
  const [initialSlot, setInitialSlot] = useState({})
  const [detailEntry, setDetailEntry] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [teacherFormOpen, setTeacherFormOpen] = useState(false)
  const [editingTeacher, setEditingTeacher] = useState(null)

  const canManage = canManageAcademicData(user?.role)
  const teachers = (data?.teachers ?? []).filter((t) => !specialtyCode || t.specialtyCode === specialtyCode)
  const activeTeacherId = teachers.some((t) => t.id === selectedTeacherId)
    ? selectedTeacherId
    : (teachers[0]?.id ?? '')
  const teacherEntries = useMemo(() => getEntriesForTeacher(data?.scheduleEntries ?? [], activeTeacherId), [data?.scheduleEntries, activeTeacherId])
  const visibleEntries = useMemo(
    () => searchScheduleEntries(teacherEntries, search, data),
    [teacherEntries, search, data],
  )
  const term = search.trim().toLowerCase()
  const activeTeacher = lookup.teacher(activeTeacherId)
  const weeklyHours = getTeacherHours(data?.scheduleEntries ?? [], activeTeacherId)

  const openAdd = (day = 0, period = 0) => {
    setEditingEntry(null)
    setInitialSlot({ teacherId: activeTeacherId, day, period })
    setFormOpen(true)
  }

  const openEdit = (entry) => {
    setDetailEntry(null)
    if (!canEditScheduleEntry(user, entry)) {
      toast.error('Accès refusé', { description: 'Vous ne pouvez modifier que vos propres séances.' })
      return
    }
    setInitialSlot({})
    setEditingEntry(entry)
    setFormOpen(true)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    const label = `${lookup.courseLabel(deleteTarget.courseId)} · ${lookup.group(deleteTarget.groupId)?.name ?? ''}`
    await deleteEntry(deleteTarget.id, label)
    setDeleteTarget(null)
    setDetailEntry(null)
  }

  const filteredTeachers = teachers.filter((t) =>
    `${t.firstName} ${t.lastName} ${t.email ?? ''} ${t.specialtyCode ?? ''}`.toLowerCase().includes(directorySearch.toLowerCase()),
  )

  return (
    <>
      <PageHeader
        title="Grille de disponibilité — Enseignants"
        subtitle="Disponibilité par jour (Lundi–Samedi) et par créneau (P1–P5)"
        search={search}
        onSearch={setSearch}
        actions={[
          <Button key="export" variant="export" onClick={() => {
            exportGoogleSitesCsv(visibleEntries, data)
            toast.success('Export CSV téléchargé.', { description: 'Importez-le ensuite dans Google Sheets / Google Sites.' })
          }}>
            <Download size={13} /> Exporter Google Sites
          </Button>,
          <Button key="new" onClick={() => openAdd()}><Plus size={14} /> Nouveau créneau</Button>,
        ]}
      />

      <div className="space-y-4 p-4 sm:p-5">
        <div className="surface flex flex-wrap items-center justify-between gap-3 px-3.5 py-3">
          <label className="flex items-center gap-2 text-[11px] font-bold text-ink">
            Enseignant :
            <select
              className="input h-8 w-auto min-w-[180px] max-w-[240px]"
              value={activeTeacherId}
              onChange={(e) => setSelectedTeacherId(e.target.value)}
            >
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>{t.firstName} {t.lastName}</option>
              ))}
            </select>
            <Badge tone="purple">{weeklyHours} h / {activeTeacher?.maxHours ?? 20} h</Badge>
          </label>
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

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-3 text-[10px] text-[#788396]">
              <span><i className="mr-1.5 inline-block h-2 w-2 rounded-[2px] bg-[#b8f0d2]" />Libre</span>
              <span><i className="mr-1.5 inline-block h-2 w-2 rounded-[2px] bg-[#c93d59]" />Occupé</span>
            </div>
            <div className="h-4 w-px bg-line" />
            <Button variant="outline" title="Exporter la grille en PDF" onClick={() => exportWeeklyGrid(visibleEntries, data, `Disponibilité — ${lookup.teacherName(activeTeacherId)}`, 'grille-enseignant.pdf')}>
              <FileText size={13} /> PDF
            </Button>
            <Button variant="outline" title="Exporter en Excel" onClick={() => exportExcelSchedule(visibleEntries, data, 'grille-enseignant.xlsx')}>
              <FileSpreadsheet size={13} /> Excel
            </Button>
          </div>
        </div>

        <WeeklyGrid
          periods={periods}
          entries={visibleEntries}
          lookup={lookup}
          onAdd={(day, period) => canManage || (user?.teacherId === activeTeacherId) ? openAdd(day, period) : toast.error('Accès refusé')}
          onEntryClick={openEdit}
          readOnly={!canManage && user?.teacherId !== activeTeacherId}
          filterFn={term ? (e) => `${lookup.group(e.groupId)?.name ?? ''} ${lookup.courseLabel(e.courseId)} ${lookup.room(e.roomId)?.name ?? ''} ${DAYS[e.day]?.label} ${periods.find((p)=>p.id===Number(e.period))?.code ?? ''}`.toLowerCase().includes(term) : undefined}
        />

        <section className="surface p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Users size={15} className="text-primary" />
              <h2 className="text-[13px] font-extrabold text-navy">Annuaire des enseignants</h2>
              <Badge tone="grey">{teachers.length} enseignants</Badge>
            </div>
            <div className="flex items-center gap-2">
              <SearchInput value={directorySearch} onChange={setDirectorySearch} placeholder="Filtrer un enseignant..." className="w-48" />
              {canManage && <Button variant="outline" onClick={() => { setEditingTeacher(null); setTeacherFormOpen(true) }}><UserPlus size={13} /> Ajouter</Button>}
            </div>
          </div>
          <div className="table-scroll overflow-x-auto">
            <table className="w-full min-w-[680px] text-left">
              <thead>
                <tr>
                  <th className="th-cell">Enseignant</th>
                  <th className="th-cell">Spécialité</th>
                  <th className="th-cell">Email</th>
                  <th className="th-cell">Heures / semaine</th>
                  <th className="th-cell">Séances</th>
                  <th className="th-cell text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTeachers.map((t) => {
                  const count = getTeacherHours(data?.scheduleEntries ?? [], t.id)
                  return (
                    <tr key={t.id} className="border-b border-line last:border-0 hover:bg-canvas/70">
                      <td className="px-3 py-2.5 text-[11px] font-bold text-navy">{t.firstName} {t.lastName}</td>
                      <td className="px-3 py-2.5 text-[10px] text-[#59657a]">{t.specialtyCode}</td>
                      <td className="px-3 py-2.5 text-[10px] text-muted">{t.email}</td>
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-[#eef1f6]">
                            <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, (count / (t.maxHours || 20)) * 100)}%` }} />
                          </div>
                          <span className="text-[10px] font-bold text-[#46516a]">{count}/{t.maxHours}</span>
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-[10px] text-[#59657a]">{count}</td>
                      <td className="px-3 py-2.5 text-right">
                        <Button variant="light" className="px-2 py-1" onClick={() => { setSelectedTeacherId(t.id); setEditingTeacher(null); }}>Voir grille</Button>
                        {canManage && (
                          <Button variant="outline" className="ml-1.5 px-2 py-1" onClick={() => { setEditingTeacher(t); setTeacherFormOpen(true) }}>Modifier</Button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <ScheduleEntryForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        entry={editingEntry}
        initial={initialSlot}
      />

      <TeacherForm open={teacherFormOpen} onClose={() => setTeacherFormOpen(false)} teacher={editingTeacher} />

      <Modal open={Boolean(detailEntry)} onClose={() => setDetailEntry(null)} title="Détails du créneau" width="max-w-md">
        {detailEntry && (
          <div className="space-y-3 text-[11px]">
            <div className="rounded-lg border border-line bg-canvas p-3">
              <p className="text-[10px] font-bold text-muted">Groupe</p>
              <p className="font-extrabold text-navy">{lookup.group(detailEntry.groupId)?.name}</p>
              <p className="mt-2 text-[10px] font-bold text-muted">Matière</p>
              <p className="font-extrabold text-navy">{lookup.courseLabel(detailEntry.courseId)}</p>
              <p className="mt-2 text-[10px] font-bold text-muted">Enseignant</p>
              <p className="font-bold text-ink">{lookup.teacherName(detailEntry.teacherId)}</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-lg border border-line p-2.5">
                <p className="text-[10px] text-muted">Jour & créneau</p>
                <p className="font-bold text-ink">{DAYS[detailEntry.day]?.label} · {periods.find((p) => p.id === Number(detailEntry.period))?.code} ({periods.find((p) => p.id === Number(detailEntry.period))?.label})</p>
              </div>
              <div className="rounded-lg border border-line p-2.5">
                <p className="text-[10px] text-muted">Salle / Type</p>
                <p className="font-bold text-ink">{lookup.room(detailEntry.roomId)?.name} · {detailEntry.sessionType}</p>
              </div>
            </div>
            {detailEntry.notes && <p className="text-[10px] text-muted">Note : {detailEntry.notes}</p>}
            <div className="flex justify-end gap-2 pt-2">
              {canEditScheduleEntry(user, detailEntry) && (
                <>
                  <Button variant="danger" onClick={() => setDeleteTarget(detailEntry)}>Supprimer</Button>
                  <Button onClick={() => openEdit(detailEntry)}>Modifier</Button>
                </>
              )}
              <Button variant="light" onClick={() => setDetailEntry(null)}>Fermer</Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Supprimer ce créneau ?"
        message="La séance sera retirée de la grille et la disponibilité de l’enseignant, de la salle et du groupe sera mise à jour."
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </>
  )
}
