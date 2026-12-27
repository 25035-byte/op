import React, { useMemo, useState } from 'react'
import { CalendarDays, Download, FileSpreadsheet, FileText, Plus, Presentation } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'
import { toast } from 'sonner'
import { useData } from '../context/DataContext'
import { useAuth } from '../context/AuthContext'
import { useLookup } from '../hooks/useLookup'
import { canManageAcademicData } from '../services/authService'
import { EVENT_CATEGORIES } from '../constants/academic'
import { searchIncludes } from '../utils/searchUtils'
import { exportToExcel, exportToICS, exportToPDF } from '../utils/exportUtils'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import EventForm from '../components/forms/EventForm'
import DefenseForm from '../components/forms/DefenseForm'

export default function Events() {
  const { data, deleteEvent } = useData()
  const { user } = useAuth()
  const lookup = useLookup()
  const canManage = canManageAcademicData(user?.role)

  const [tab, setTab] = useState('events')
  const [category, setCategory] = useState('')
  const [search, setSearch] = useState('')
  const [eventFormOpen, setEventFormOpen] = useState(false)
  const [defenseFormOpen, setDefenseFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const term = search.trim()
  const events = useMemo(() => (data?.events ?? [])
    .filter((e) => !category || e.category === category)
    .filter((e) => !term || searchIncludes(`${e.title} ${e.description ?? ''} ${e.location ?? ''} ${e.category}`, term))
    .sort((a, b) => a.eventDate.localeCompare(b.eventDate)), [data?.events, category, term])
  const defenses = useMemo(() => (data?.defenses ?? [])
    .filter((d) => !term || searchIncludes(`${d.title} ${lookup.teacherName(d.supervisorId)} ${lookup.room(d.roomId)?.name ?? ''}`, term))
    .sort((a, b) => a.defenseDate.localeCompare(b.defenseDate)), [data?.defenses, term, lookup])

  const currentRows = tab === 'events' ? events : defenses
  const headers = tab === 'events'
    ? ['Date', 'Horaire', 'Titre', 'Catégorie', 'Lieu', 'Organisateur', 'Participants']
    : ['Date', 'Horaire', 'Soutenance', 'Niveau', 'Étudiant', 'Encadrant', 'Salle', 'Jury']
  const rows = tab === 'events'
    ? events.map((e) => [format(parseISO(e.eventDate), 'dd/MM/yyyy', { locale: fr }), `${e.startTime}–${e.endTime}`, e.title, e.category, e.location ?? lookup.room(e.roomId)?.name ?? '', lookup.teacherName(e.organizerId), (e.participants ?? []).join(', ')])
    : defenses.map((d) => {
      const student = lookup.student(d.studentId)
      return [format(parseISO(d.defenseDate), 'dd/MM/yyyy', { locale: fr }), `${d.startTime}–${d.endTime}`, d.title, `${d.levelCode} ${d.specialtyCode}`, student ? `${student.firstName} ${student.lastName}` : '—', lookup.teacherName(d.supervisorId), lookup.room(d.roomId)?.name ?? '', (d.jury ?? []).join(', ')]
    })

  return (
    <>
      <PageHeader
        title="Événements & Soutenances"
        subtitle="Calendrier des soutenances, présentations, conférences et activités académiques"
        search={search}
        onSearch={setSearch}
        actions={[
          <Button key="pdf" variant="outline" onClick={() => exportToPDF(tab === 'events' ? 'Événements académiques' : 'Planning des soutenances', headers, rows, 'evenements.pdf')}><FileText size={13} /> PDF</Button>,
          <Button key="xls" variant="outline" onClick={() => exportToExcel(headers, rows, tab === 'events' ? 'evenements.xlsx' : 'soutenances.xlsx', tab === 'events' ? 'Événements' : 'Soutenances')}><FileSpreadsheet size={13} /> Excel</Button>,
          <Button key="ics" variant="export" onClick={() => { exportToICS(currentRows.map((e) => ({ id: e.id, title: e.title, date: e.eventDate ?? e.defenseDate, startTime: e.startTime, endTime: e.endTime, location: e.location ?? lookup.room(e.roomId)?.name, description: e.description })), 'evenements.ics'); toast.success('Calendrier ICS téléchargé.') }}><Download size={13} /> Calendrier</Button>,
          canManage && <Button key="add" onClick={() => { setEditing(null); if (tab === 'events') setEventFormOpen(true); else setDefenseFormOpen(true) }}><Plus size={14} /> {tab === 'events' ? 'Nouvel événement' : 'Nouvelle soutenance'}</Button>,
        ].filter(Boolean)}
      />

      <div className="space-y-4 p-4 sm:p-5">
        <div className="surface flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5">
          <div className="flex gap-1 rounded-lg bg-canvas p-1">
            <button type="button" onClick={() => setTab('events')} className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[11px] font-bold ${tab === 'events' ? 'bg-white text-primary shadow-sm' : 'text-muted hover:text-ink'}`}>
              <CalendarDays size={13} /> Événements <Badge tone="grey">{events.length}</Badge>
            </button>
            <button type="button" onClick={() => setTab('defenses')} className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[11px] font-bold ${tab === 'defenses' ? 'bg-white text-primary shadow-sm' : 'text-muted hover:text-ink'}`}>
              <Presentation size={13} /> Soutenances <Badge tone="grey">{defenses.length}</Badge>
            </button>
          </div>
          {tab === 'events' && (
            <label className="flex items-center gap-2 text-[10px] font-bold text-[#59657a]">
              Catégorie
              <select className="input h-8 w-40" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="">Toutes</option>
                {EVENT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
          )}
        </div>

        <section className="surface p-4">
          <h2 className="mb-3 text-[13px] font-extrabold text-navy">{tab === 'events' ? 'Agenda des événements' : 'Planning des soutenances'}</h2>
          <div className="table-scroll overflow-x-auto">
            <table className="w-full min-w-[820px] text-left">
              <thead><tr>{headers.map((h) => <th key={h} className="th-cell">{h}</th>)}{canManage && <th className="th-cell text-right">Actions</th>}</tr></thead>
              <tbody>
                {tab === 'events' ? events.map((e) => (
                  <tr key={e.id} className="border-b border-line last:border-0 hover:bg-canvas/70">
                    <td className="px-3 py-2.5 text-[10px] font-bold text-navy">{format(parseISO(e.eventDate), 'dd/MM/yyyy', { locale: fr })}</td>
                    <td className="px-3 py-2.5 text-[10px] text-[#59657a]">{e.startTime}–{e.endTime}</td>
                    <td className="px-3 py-2.5">
                      <p className="text-[10px] font-extrabold text-navy">{e.title}</p>
                      {e.description && <p className="max-w-xs truncate text-[9px] text-muted">{e.description}</p>}
                    </td>
                    <td className="px-3 py-2.5"><Badge tone={e.category === 'Soutenance' ? 'purple' : 'green'}>{e.category}</Badge></td>
                    <td className="px-3 py-2.5 text-[10px] text-[#59657a]">{e.location ?? '—'}</td>
                    <td className="px-3 py-2.5 text-[10px] text-[#59657a]">{lookup.teacherName(e.organizerId)}</td>
                    <td className="max-w-[180px] truncate px-3 py-2.5 text-[10px] text-muted">{(e.participants ?? []).join(', ') || '—'}</td>
                    {canManage && <td className="px-3 py-2.5 text-right">
                      <Button variant="light" className="px-2 py-1" onClick={() => { setEditing(e); setEventFormOpen(true) }}>Modifier</Button>
                      <Button variant="outline" className="ml-1.5 px-2 py-1 text-busy-accent" onClick={() => setDeleteTarget({ id: e.id, label: e.title, isDefense: false })}>Supprimer</Button>
                    </td>}
                  </tr>
                )) : defenses.map((d) => {
                  const student = lookup.student(d.studentId)
                  return (
                    <tr key={d.id} className="border-b border-line last:border-0 hover:bg-canvas/70">
                      <td className="px-3 py-2.5 text-[10px] font-bold text-navy">{format(parseISO(d.defenseDate), 'dd/MM/yyyy', { locale: fr })}</td>
                      <td className="px-3 py-2.5 text-[10px] text-[#59657a]">{d.startTime}–{d.endTime}</td>
                      <td className="px-3 py-2.5 text-[10px] font-extrabold text-navy">{d.title}</td>
                      <td className="px-3 py-2.5 text-[10px] text-[#59657a]">{d.levelCode} {d.specialtyCode}</td>
                      <td className="px-3 py-2.5 text-[10px] text-[#59657a]">{student ? `${student.firstName} ${student.lastName}` : '—'}</td>
                      <td className="px-3 py-2.5 text-[10px] text-[#59657a]">{lookup.teacherName(d.supervisorId)}</td>
                      <td className="px-3 py-2.5 text-[10px] text-[#59657a]">{lookup.room(d.roomId)?.name ?? '—'}</td>
                      <td className="max-w-[180px] truncate px-3 py-2.5 text-[10px] text-muted">{(d.jury ?? []).join(', ') || '—'}</td>
                      {canManage && <td className="px-3 py-2.5 text-right">
                        <Button variant="light" className="px-2 py-1" onClick={() => { setEditing(d); setDefenseFormOpen(true) }}>Modifier</Button>
                        <Button variant="outline" className="ml-1.5 px-2 py-1 text-busy-accent" onClick={() => setDeleteTarget({ id: d.id, label: d.title, isDefense: true })}>Supprimer</Button>
                      </td>}
                    </tr>
                  )
                })}
                {currentRows.length === 0 && <tr><td colSpan={headers.length + (canManage ? 1 : 0)} className="py-8 text-center text-[11px] text-muted">Aucune donnée pour cette vue.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <EventForm open={eventFormOpen} onClose={() => setEventFormOpen(false)} event={tab === 'events' ? editing : null} />
      <DefenseForm open={defenseFormOpen} onClose={() => setDefenseFormOpen(false)} defense={tab === 'defenses' ? editing : null} />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Supprimer cet élément ?"
        message={`« ${deleteTarget?.label ?? ''} » sera définitivement supprimé.`}
        onConfirm={async () => { await deleteEvent(deleteTarget.id, deleteTarget.label, deleteTarget.isDefense); setDeleteTarget(null) }}
        onClose={() => setDeleteTarget(null)}
      />
    </>
  )
}
