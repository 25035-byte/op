import { lazy, Suspense, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { format, formatDistanceToNow, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'
import { CalendarPlus, CircleCheck, ClipboardPlus, Plus, TriangleAlert } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import { useLookup } from '../hooks/useLookup'
import { useNow } from '../hooks/useNow'
import { canManageAcademicData } from '../services/authService'
import { getEntriesForDayPeriod } from '../services/scheduleService'
import { currentWeekInfo, DAYS, PERIODS, ROLES } from '../constants/academic'
import { computeAlerts } from '../utils/alerts'
import { dayIndexOf, formatDate, formatTime, toISODate } from '../utils/dates'
import { plural } from '../utils/text'
import { buildSessions, currentOrNextSlot, findNextSession, sessionStatus, TYPE_TONES } from '../utils/timetable'
import Badge from '../components/ui/Badge'
import PageHeader from '../components/ui/PageHeader'
import Panel, { Quiet, Row } from '../components/dashboard/Panel'

const DashboardCharts = lazy(() => import('../components/dashboard/DashboardCharts'))
const BARS = { primary: 'bg-primary', success: 'bg-success', warning: 'bg-warning' }
const QUICK = [
  { to: '/emploi-du-temps?nouveau=1', label: 'Nouvelle séance', icon: Plus },
  { to: '/examens?nouveau=1', label: 'Nouvel examen', icon: ClipboardPlus },
  { to: '/evenements?onglet=evenements&nouveau=1', label: 'Nouvel événement', icon: CalendarPlus },
]

function Stat({ to, label, value, hint, tone = '' }) {
  return (
    <Link to={to} className="min-w-0 bg-surface p-4 transition-colors hover:bg-subtle active:bg-subtle lg:p-5">
      <p className="text-muted">{label}</p>
      <p className={`mt-1 text-[1.75rem] font-semibold leading-none tracking-tight tabular-nums ${tone}`}>{value}</p>
      <p className="mt-2 text-[13px] text-muted">{hint}</p>
    </Link>
  )
}

export default function Dashboard() {
  const { data } = useData()
  const { user } = useAuth()
  const lookup = useLookup()
  const now = useNow()
  const [allAlerts, setAllAlerts] = useState(false)
  const canManage = canManageAcademicData(user?.role)
  const isTeacher = user?.role === ROLES.TEACHER && Boolean(user?.teacherId)
  const week = currentWeekInfo()
  const today = toISODate(now)

  const sessions = useMemo(() => buildSessions(data), [data])
  const mine = useMemo(() => (isTeacher ? sessions.filter((s) => s.teacherId === user.teacherId) : sessions), [sessions, isTeacher, user])
  const alerts = useMemo(() => {
    const list = computeAlerts(data, today)
    return isTeacher ? list.filter((a) => a.to.includes(user.teacherId)) : list
  }, [data, today, isTeacher, user])
  const exams = useMemo(() => data.examinations.filter((e) => e.examDate >= today && (!isTeacher || e.teacherId === user.teacherId || e.supervisorId === user.teacherId))
    .sort((a, b) => `${a.examDate}-${a.period}`.localeCompare(`${b.examDate}-${b.period}`)), [data, today, isTeacher, user])
  const agenda = useMemo(() => [
    ...data.events.map((e) => ({ id: e.id, title: e.title, date: e.eventDate, start: e.startTime, end: e.endTime, place: e.location || lookup.room(e.roomId)?.name, category: e.category, to: '/evenements?onglet=evenements' })),
    ...data.defenses.map((d) => ({ id: d.id, title: d.title, date: d.defenseDate, start: d.startTime, end: d.endTime, place: lookup.room(d.roomId)?.name, category: 'Soutenance', to: '/evenements?onglet=soutenances' })),
  ].filter((e) => e.date >= today).sort((a, b) => `${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`)), [data, today, lookup])

  const todayIndex = dayIndexOf(now)
  const todaySessions = mine.filter((s) => s.day === todayIndex)
  const next = findNextSession(mine, now)
  const upcoming = next ? mine.filter((s) => s.day === next.session.day && s.start >= next.session.start && !(next.offset === 0 && todaySessions.includes(s))) : []
  const later = upcoming.length || !next ? upcoming : mine.filter((s) => s.day > todayIndex)
  const slot = currentOrNextSlot(now)
  const occupied = new Set(getEntriesForDayPeriod(data.scheduleEntries, slot.day, slot.period).map((e) => e.roomId)).size
  const slotName = slot.isCurrent ? `En ce moment, ${PERIODS[slot.period].label}` : `${DAYS[slot.day].label} ${PERIODS[slot.period].label}`
  const activities = [...(data.activityLogs ?? [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6)
  const sessionLink = (s) => `/emploi-du-temps?groupe=${s.groupId}`
  const labs = data.rooms.filter((r) => r.kind === 'Laboratoire').length

  const sessionRow = (s, date) => {
    const status = date ? sessionStatus(s, date, now) : null
    return (
      <Row
        key={s.id} to={sessionLink(s)} lead={s.start} sub={s.end} bar={BARS[TYPE_TONES[s.type]]} title={s.title}
        text={[s.roomName, s.groupName, !isTeacher && s.teacherName].filter(Boolean).join(' · ')}
        badge={status?.state === 'current' ? <Badge tone="primary">En cours</Badge> : status?.state === 'past' ? <Badge>Terminé</Badge> : null}
      />
    )
  }

  return (
    <>
      <PageHeader title="Tableau de bord" subtitle={`${week.label} · Année ${data.academicYear}`} />
      <div className="space-y-4 p-4 lg:space-y-5 lg:px-8 lg:pt-5">
        <div className="lg:hidden">
          <p className="text-xl font-semibold tracking-tight">Bonjour{isTeacher ? ` ${user.fullName.split(' ')[0]}` : ''}</p>
          <p className="text-muted"><span className="inline-block first-letter:uppercase">{format(now, 'EEEE d MMMM', { locale: fr })}</span> · semaine {week.weekNumber}</p>
        </div>

        {canManage && (
          <nav aria-label="Actions rapides" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:px-0">
            {QUICK.map(({ to, label, icon: Icon }, i) => <Link key={to} to={to} className={`btn shrink-0 ${i === 0 ? 'btn-primary' : 'btn-secondary'}`}><Icon size={16} aria-hidden="true" /> {label}</Link>)}
          </nav>
        )}

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-5">
          <Panel title="Séances du jour" to="/emploi-du-temps" linkLabel="Planning">
            {todaySessions.length ? <ul>{todaySessions.map((s) => sessionRow(s, now))}</ul> : <Quiet>Aucune séance aujourd’hui.</Quiet>}
          </Panel>
          <Panel title={next && next.offset > 0 ? `À suivre, ${formatDate(toISODate(next.date), 'EEEE d MMMM')}` : 'Séances suivantes'} to="/emploi-du-temps" linkLabel="Planning">
            {later.length ? <ul>{later.slice(0, 5).map((s) => sessionRow(s))}</ul> : <Quiet>Aucune autre séance à venir.</Quiet>}
          </Panel>
        </div>

        <section aria-label="Chiffres clés" className="overflow-hidden rounded-xl border border-line bg-line">
          <div className="grid grid-cols-1 gap-px min-[300px]:grid-cols-2 lg:grid-cols-4">
            <Stat to="/salles" label="Salles libres" value={data.rooms.length - occupied} hint={slotName} tone="text-success-ink" />
            <Stat to="/salles" label="Salles occupées" value={occupied} hint={slotName} />
            <Stat to="/examens" label="Examens à venir" value={data.examinations.filter((e) => e.examDate >= today).length} hint="Partiels, finaux, rattrapages" />
            <Stat to="/evenements" label="Événements à venir" value={agenda.length} hint="Avec les soutenances" />
            <Stat to="/emploi-du-temps" label="Séances" value={data.scheduleEntries.length} hint={`Par semaine, sur ${DAYS.length * PERIODS.length} créneaux`} />
            <Stat to="/enseignants" label="Enseignants" value={data.teachers.length} hint={plural(data.courses.length, 'matière')} />
            <Stat to="/groupes" label="Étudiants" value={data.students.length} hint={plural(data.groups.length, 'groupe')} />
            <Stat to="/salles" label="Salles & Labos" value={data.rooms.length} hint={`dont ${plural(labs, 'laboratoire')}`} />
          </div>
        </section>

        <Panel title={alerts.length ? `Conflits et alertes (${alerts.length})` : 'Conflits et alertes'}>
          {alerts.length ? (
            <><ul className="lg:grid lg:grid-cols-2 lg:gap-x-4">
              {(allAlerts ? alerts : alerts.slice(0, 4)).map((a) => (
                <Row key={a.id} to={a.to} title={<span className="flex items-start gap-2"><TriangleAlert size={16} className={`mt-0.5 shrink-0 ${a.level === 'danger' ? 'text-danger' : 'text-warning'}`} aria-hidden="true" />{a.title}</span>} text={a.message} />
              ))}
            </ul>
            {alerts.length > 4 && <button type="button" aria-expanded={allAlerts} onClick={() => setAllAlerts((v) => !v)} className="link min-h-11 px-2">{allAlerts ? 'Réduire la liste' : `Afficher les ${alerts.length - 4} autres`}</button>}</>
          ) : <p className="flex items-center gap-2 px-2 pb-4 pt-2 text-muted"><CircleCheck size={17} className="text-success" aria-hidden="true" /> Aucun conflit d’enseignant, de salle ou de groupe.</p>}
        </Panel>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-5">
          <Panel title="Prochains examens" to="/examens">
            {exams.length ? (
              <ul>{exams.slice(0, 4).map((e) => <Row key={e.id} to="/examens" lead={formatDate(e.examDate, 'd MMM')} sub={PERIODS[e.period]?.start} title={e.title} text={[lookup.room(e.roomId)?.name, lookup.group(e.groupId)?.name].filter(Boolean).join(' · ')} badge={<Badge tone="danger">{e.type}</Badge>} />)}</ul>
            ) : <Quiet>Aucun examen à venir.</Quiet>}
          </Panel>
          <Panel title="Prochains événements" to="/evenements">
            {agenda.length ? (
              <ul>{agenda.slice(0, 4).map((e) => <Row key={e.id} to={e.to} lead={formatDate(e.date, 'd MMM')} sub={formatTime(e.start)} title={e.title} text={[e.category, e.place].filter(Boolean).join(' · ')} />)}</ul>
            ) : <Quiet>Aucun événement à venir.</Quiet>}
          </Panel>
        </div>

        <Suspense fallback={<div className="panel h-72 animate-pulse" />}><DashboardCharts entries={data.scheduleEntries} today={todayIndex} /></Suspense>

        <Panel title="Activité récente">
          {activities.length ? (
            <ul className="divide-y divide-line px-2">
              {activities.map((a) => (
                <li key={a.id} className="flex flex-wrap items-baseline justify-between gap-x-4 py-2.5">
                  <span className="min-w-0 break-words"><span className="font-medium">{a.action}</span> <span className="text-muted">· {a.entityLabel}</span></span>
                  <span className="text-[13px] text-muted">{a.actor}, {formatDistanceToNow(parseISO(a.createdAt), { addSuffix: true, locale: fr })}</span>
                </li>
              ))}
            </ul>
          ) : <Quiet>Aucune activité enregistrée.</Quiet>}
        </Panel>
      </div>
    </>
  )
}
