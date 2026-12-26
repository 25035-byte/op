import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CalendarDays, CalendarPlus, Presentation } from 'lucide-react'
import { useData } from '../context/DataContext'
import { useCreateParam } from '../hooks/useCreateParam'
import { useLookup } from '../hooks/useLookup'
import { useStoredState } from '../hooks/useStoredState'
import { EVENT_CATEGORIES } from '../constants/academic'
import { exportToICS } from '../utils/exportUtils'
import { formatDate, formatTime, toISODate } from '../utils/dates'
import Badge from '../components/ui/Badge'
import Segmented from '../components/ui/Segmented'
import CatalogPage from '../components/catalog/CatalogPage'
import EventForm from '../components/forms/EventForm'
import DefenseForm from '../components/forms/DefenseForm'

const TABS = ['evenements', 'soutenances']
const hours = (e) => `${formatTime(e.startTime)}–${formatTime(e.endTime)}`
const CATEGORY_TONE = { Soutenance: 'primary', Conférence: 'info', Séminaire: 'success' }
const dateColumn = (get) => ({
  key: 'date', header: 'Date', sort: (e) => `${get(e)} ${e.startTime}`, nowrap: true,
  render: (e) => <><span className="font-medium text-ink">{formatDate(get(e), 'EEE d MMM yyyy')}</span><span className="block tabular-nums">{hours(e)}</span></>,
})
const dateLine = (iso, e) => <span key="d" className="font-medium text-ink"><span className="inline-block first-letter:uppercase">{formatDate(iso, 'EEEE d MMMM')}</span>, {hours(e)}</span>
const momentFilter = { key: 'moment', label: 'Période', allLabel: 'Toutes', get: (e) => e.moment, order: ['À venir', 'Passé'] }
const calendarExport = (toEvent, file) => ({ label: 'Calendrier', hint: 'Fichier ICS (Google, Apple, Outlook)', icon: CalendarPlus, run: (rows) => exportToICS(rows.map(toEvent), file) })

export default function Events() {
  const { data, deleteEvent } = useData()
  const lookup = useLookup()
  const create = useCreateParam()
  const [params, setParams] = useSearchParams()
  const [storedTab, setStoredTab] = useStoredState('evenements-onglet', 'evenements')
  const [startOpen, setStartOpen] = useState(create)
  const requested = TABS.includes(params.get('onglet')) ? params.get('onglet') : null
  const tab = requested ?? storedTab
  const today = toISODate(new Date())

  useEffect(() => {
    if (!params.has('onglet')) return
    if (requested) setStoredTab(requested)
    setParams({}, { replace: true })
  }, [params, requested, setParams, setStoredTab])
  const changeTab = (value) => { setStartOpen(false); setStoredTab(value) }

  const events = useMemo(() => data.events.map((e) => ({ ...e, moment: e.eventDate >= today ? 'À venir' : 'Passé' })), [data.events, today])
  const defenses = useMemo(() => data.defenses.map((d) => ({ ...d, moment: d.defenseDate >= today ? 'À venir' : 'Passé' })), [data.defenses, today])
  const placeOf = useMemo(() => (e) => e.location || lookup.room(e.roomId)?.name || '—', [lookup])
  const studentOf = useMemo(() => (d) => { const s = lookup.student(d.studentId); return s ? `${s.firstName} ${s.lastName}` : '—' }, [lookup])
  const organizerOf = useMemo(() => (e) => (e.organizerId ? lookup.teacherName(e.organizerId) : '—'), [lookup])

  const eventFilters = useMemo(() => [
    { key: 'category', label: 'Catégorie', allLabel: 'Toutes', get: (e) => e.category, order: EVENT_CATEGORIES },
    { key: 'place', label: 'Lieu', get: placeOf },
    momentFilter,
  ], [placeOf])
  const defenseFilters = useMemo(() => [
    { key: 'levelCode', label: 'Niveau', get: (d) => d.levelCode },
    { key: 'specialtyCode', label: 'Filière', allLabel: 'Toutes', get: (d) => d.specialtyCode },
    { key: 'supervisorId', label: 'Encadrant', get: (d) => d.supervisorId, optionLabel: lookup.teacherName },
    momentFilter,
  ], [lookup])
  const eventText = useMemo(() => (e) => `${e.title} ${e.description ?? ''} ${placeOf(e)} ${e.category} ${organizerOf(e)} ${(e.participants ?? []).join(' ')}`, [placeOf, organizerOf])
  const defenseText = useMemo(() => (d) => `${d.title} ${studentOf(d)} ${lookup.teacherName(d.supervisorId)} ${lookup.room(d.roomId)?.name ?? ''} ${(d.jury ?? []).join(' ')}`, [studentOf, lookup])

  const shared = {
    title: 'Événements & Soutenances', subtitle: 'Soutenances, conférences, séminaires et activités académiques.', defaultSort: { key: 'date' }, startOpen,
    toolbar: (
      <Segmented
        label="Type de calendrier" value={tab} onChange={changeTab} className="w-full sm:w-fit"
        options={[{ value: 'evenements', label: 'Événements', icon: CalendarDays, count: events.length }, { value: 'soutenances', label: 'Soutenances', icon: Presentation, count: defenses.length }]}
      />
    ),
  }

  if (tab === 'soutenances') {
    return (
      <CatalogPage
        key="soutenances" storageKey="soutenances" {...shared} noun={['soutenance', 'soutenances']} emptyIcon={Presentation}
        items={defenses} searchText={defenseText} searchPlaceholder="Projet, étudiant, encadrant…" filters={defenseFilters}
        columns={[
          dateColumn((d) => d.defenseDate),
          { key: 'title', header: 'Soutenance', sort: (d) => d.title, opens: true, render: (d) => <>{d.title}<span className="block font-normal text-muted">{studentOf(d)}</span></> },
          { key: 'level', header: 'Niveau', sort: (d) => `${d.levelCode} ${d.specialtyCode}`, render: (d) => `${d.levelCode} · ${d.specialtyCode}`, nowrap: true },
          { key: 'supervisor', header: 'Encadrant', sort: (d) => lookup.teacherName(d.supervisorId), render: (d) => lookup.teacherName(d.supervisorId) },
          { key: 'room', header: 'Salle', sort: (d) => lookup.room(d.roomId)?.name, render: (d) => lookup.room(d.roomId)?.name ?? '—' },
          { key: 'jury', header: 'Jury', render: (d) => (d.jury ?? []).join(', ') || '—' },
        ]}
        card={(d) => ({ title: d.title, lines: [dateLine(d.defenseDate, d), [lookup.room(d.roomId)?.name, studentOf(d)].filter(Boolean).join(' · ')], badges: <><Badge tone="primary">{d.levelCode} · {d.specialtyCode}</Badge>{d.moment === 'Passé' && <Badge>Passée</Badge>}</> })}
        detailRows={(d) => [
          ['Date', formatDate(d.defenseDate, 'EEEE d MMMM yyyy')], ['Horaire', hours(d)], ['Étudiant', studentOf(d)], ['Niveau', `${d.levelCode} · ${d.specialtyCode}`],
          ['Encadrant', lookup.teacherName(d.supervisorId)], ['Salle', lookup.room(d.roomId)?.name], ['Jury', (d.jury ?? []).join(', ')], ['Note', d.grade],
        ]}
        exportConfig={{
          title: 'Planning des soutenances', file: 'soutenances', sheet: 'Soutenances', headers: ['Date', 'Horaire', 'Soutenance', 'Niveau', 'Étudiant', 'Encadrant', 'Salle', 'Jury'],
          row: (d) => [formatDate(d.defenseDate), hours(d), d.title, `${d.levelCode} ${d.specialtyCode}`, studentOf(d), lookup.teacherName(d.supervisorId), lookup.room(d.roomId)?.name ?? '—', (d.jury ?? []).join(', ')],
        }}
        extraExports={[calendarExport((d) => ({ id: d.id, title: d.title, date: d.defenseDate, startTime: d.startTime, endTime: d.endTime, location: lookup.room(d.roomId)?.name }), 'soutenances.ics')]}
        addLabel="Nouvelle soutenance" Form={DefenseForm} formProps={(defense) => ({ defense })}
        deleteTitle="Supprimer cette soutenance ?" deleteText="sera définitivement supprimée." onDelete={(d) => deleteEvent(d.id, d.title, true)}
      />
    )
  }

  const badge = (e) => <Badge tone={CATEGORY_TONE[e.category] ?? 'warning'}>{e.category}</Badge>
  return (
    <CatalogPage
      key="evenements" storageKey="evenements" {...shared} noun={['événement', 'événements']} emptyIcon={CalendarDays}
      items={events} searchText={eventText} searchPlaceholder="Titre, lieu, organisateur…" filters={eventFilters}
      columns={[
        dateColumn((e) => e.eventDate),
        { key: 'title', header: 'Titre', sort: (e) => e.title, opens: true, render: (e) => <>{e.title}{e.description && <span className="block font-normal text-muted">{e.description}</span>}</> },
        { key: 'category', header: 'Catégorie', sort: (e) => e.category, render: badge },
        { key: 'place', header: 'Lieu', sort: placeOf, render: placeOf },
        { key: 'organizer', header: 'Organisateur', sort: organizerOf, render: organizerOf },
      ]}
      card={(e) => ({ title: e.title, lines: [dateLine(e.eventDate, e), placeOf(e)], badges: <>{badge(e)}{e.moment === 'Passé' && <Badge>Passé</Badge>}</> })}
      detailRows={(e) => [
        ['Date', formatDate(e.eventDate, 'EEEE d MMMM yyyy')], ['Horaire', hours(e)], ['Catégorie', e.category], ['Lieu', placeOf(e)], ['Organisateur', organizerOf(e)],
        ['Participants', (e.participants ?? []).join(', ')], ['Description', e.description],
      ]}
      exportConfig={{
        title: 'Événements académiques', file: 'evenements', sheet: 'Événements', headers: ['Date', 'Horaire', 'Titre', 'Catégorie', 'Lieu', 'Organisateur', 'Participants'],
        row: (e) => [formatDate(e.eventDate), hours(e), e.title, e.category, placeOf(e), organizerOf(e), (e.participants ?? []).join(', ')],
      }}
      extraExports={[calendarExport((e) => ({ id: e.id, title: e.title, date: e.eventDate, startTime: e.startTime, endTime: e.endTime, location: placeOf(e), description: e.description }), 'evenements.ics')]}
      addLabel="Nouvel événement" Form={EventForm} formProps={(event) => ({ event })}
      deleteTitle="Supprimer cet événement ?" deleteText="sera définitivement supprimé." onDelete={(e) => deleteEvent(e.id, e.title, false)}
    />
  )
}
