import { useMemo } from 'react'
import { CalendarPlus, FileCheck2 } from 'lucide-react'
import { useData } from '../context/DataContext'
import { useCreateParam } from '../hooks/useCreateParam'
import { useLookup } from '../hooks/useLookup'
import { EXAM_TYPES, PERIODS } from '../constants/academic'
import { examToCalendar, exportToICS } from '../utils/exportUtils'
import { formatDate, toISODate } from '../utils/dates'
import { addMinutes } from '../utils/timetable'
import Badge from '../components/ui/Badge'
import CatalogPage from '../components/catalog/CatalogPage'
import ExamForm from '../components/forms/ExamForm'

const TYPE_TONE = { Partiel: 'info', Final: 'danger', Rattrapage: 'warning' }

export default function Examinations() {
  const { data, deleteExam } = useData()
  const lookup = useLookup()
  const create = useCreateParam()
  const today = toISODate(new Date())
  const items = useMemo(() => data.examinations.map((e) => ({ ...e, moment: e.examDate >= today ? 'À venir' : 'Passé' })), [data.examinations, today])
  const filters = useMemo(() => [
    { key: 'levelCode', label: 'Niveau', get: (e) => e.levelCode },
    { key: 'specialtyCode', label: 'Filière', allLabel: 'Toutes', get: (e) => e.specialtyCode },
    { key: 'groupId', label: 'Groupe', get: (e) => e.groupId, optionLabel: (id) => lookup.group(id)?.name ?? '—' },
    { key: 'roomId', label: 'Salle', allLabel: 'Toutes', get: (e) => e.roomId, optionLabel: (id) => lookup.room(id)?.name ?? '—' },
    { key: 'type', label: 'Type', get: (e) => e.type, order: EXAM_TYPES },
    { key: 'moment', label: 'Période', allLabel: 'Toutes', get: (e) => e.moment, order: ['À venir', 'Passé'] },
  ], [lookup])
  const searchText = useMemo(() => (e) => [
    e.title, lookup.courseLabel(e.courseId), lookup.group(e.groupId)?.name, lookup.room(e.roomId)?.name, lookup.teacherName(e.teacherId), e.supervisorId && lookup.teacherName(e.supervisorId), e.type,
  ].filter(Boolean).join(' '), [lookup])

  const slot = (e) => `${PERIODS[e.period]?.code ?? ''} · ${PERIODS[e.period]?.label ?? ''}`
  const hours = (e) => `${PERIODS[e.period]?.start}–${addMinutes(PERIODS[e.period]?.start, e.duration)}`
  const supervisor = (e) => (e.supervisorId ? lookup.teacherName(e.supervisorId) : '—')
  const badge = (e) => <Badge tone={TYPE_TONE[e.type]}>{e.type}</Badge>

  return (
    <CatalogPage
      storageKey="examens" title="Emploi des Examens" subtitle="Partiels, examens finaux et rattrapages." noun={['examen', 'examens']} emptyIcon={FileCheck2} startOpen={create}
      items={items} searchText={searchText} searchPlaceholder="Examen, matière, salle…" filters={filters} defaultSort={{ key: 'date' }}
      columns={[
        { key: 'date', header: 'Date', sort: (e) => `${e.examDate}-${e.period}`, nowrap: true, render: (e) => <><span className="font-medium text-ink">{formatDate(e.examDate, 'EEE d MMM yyyy')}</span><span className="block tabular-nums">{hours(e)}</span></> },
        { key: 'title', header: 'Examen', sort: (e) => e.title, opens: true, render: (e) => <>{e.title}<span className="block font-normal text-muted">{lookup.courseLabel(e.courseId)}</span></> },
        { key: 'group', header: 'Groupe', sort: (e) => lookup.group(e.groupId)?.name, render: (e) => lookup.group(e.groupId)?.name ?? '—' },
        { key: 'room', header: 'Salle', sort: (e) => lookup.room(e.roomId)?.name, render: (e) => lookup.room(e.roomId)?.name ?? '—' },
        { key: 'staff', header: 'Responsable', sort: (e) => lookup.teacherName(e.teacherId), render: (e) => <>{lookup.teacherName(e.teacherId)}{e.supervisorId && <span className="block text-[13px]">Surv. {supervisor(e)}</span>}</> },
        { key: 'type', header: 'Type', sort: (e) => e.type, render: badge },
      ]}
      card={(e) => ({
        title: e.title,
        lines: [<span key="d" className="font-medium text-ink"><span className="inline-block first-letter:uppercase">{formatDate(e.examDate, 'EEEE d MMMM')}</span>, {hours(e)}</span>, [lookup.room(e.roomId)?.name, lookup.group(e.groupId)?.name].filter(Boolean).join(' · ')],
        badges: <>{badge(e)}<Badge>{e.levelCode} · {e.specialtyCode}</Badge>{e.moment === 'Passé' && <Badge>Passé</Badge>}</>,
      })}
      detailRows={(e) => [
        ['Date', formatDate(e.examDate, 'EEEE d MMMM yyyy')], ['Horaire', hours(e)], ['Créneau', slot(e)], ['Durée', `${e.duration} min`], ['Matière', lookup.courseLabel(e.courseId)],
        ['Groupe', lookup.group(e.groupId)?.name], ['Niveau', `${e.levelCode} · ${e.specialtyCode}`], ['Salle', lookup.room(e.roomId)?.name], ['Responsable', lookup.teacherName(e.teacherId)], ['Surveillant', supervisor(e)], ['Type', e.type],
      ]}
      exportConfig={{
        title: 'Planning des examens', file: 'emploi-examens', sheet: 'Examens', headers: ['Date', 'Créneau', 'Examen', 'Niveau', 'Groupe', 'Responsable', 'Surveillant', 'Salle', 'Type'],
        row: (e) => [formatDate(e.examDate), slot(e), e.title, `${e.levelCode} ${e.specialtyCode}`, lookup.group(e.groupId)?.name ?? '—', lookup.teacherName(e.teacherId), supervisor(e), lookup.room(e.roomId)?.name ?? '—', e.type],
      }}
      extraExports={[{ label: 'Calendrier', hint: 'Fichier ICS (Google, Apple, Outlook)', icon: CalendarPlus, run: (rows) => exportToICS(rows.map((e) => examToCalendar(e, lookup)), 'examens.ics') }]}
      addLabel="Nouvel examen" Form={ExamForm} formProps={(exam) => ({ exam })}
      deleteTitle="Supprimer cet examen ?" deleteText="sera retiré du calendrier des examens." onDelete={(e) => deleteExam(e.id, e.title)}
    />
  )
}
