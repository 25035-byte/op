import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { addDays, isSameDay } from 'date-fns'
import { ChevronLeft, ChevronRight, FileSpreadsheet, FileText, Globe, Plus } from 'lucide-react'
import { useData } from '../context/DataContext'
import { useAuth } from '../context/AuthContext'
import { useLookup } from '../hooks/useLookup'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { useIsDesktop } from '../hooks/useMediaQuery'
import { useNow } from '../hooks/useNow'
import { useStoredState } from '../hooks/useStoredState'
import { canManageAcademicData } from '../services/authService'
import { checkScheduleEntry } from '../services/scheduleService'
import { DAYS, LEVELS, PERIODS, ROLES } from '../constants/academic'
import { exportExcelSchedule, exportGoogleSitesCsv, exportWeeklyGrid } from '../utils/exportUtils'
import { dayIndexOf, weekNumberOf, weekRangeLabel, weekStartOf } from '../utils/dates'
import { applyFilters, countActive, reconcileFilters } from '../utils/filters'
import { plural } from '../utils/text'
import { buildDatedItems, buildFilterSource, buildSessions, findNextSession, searchItems, sortItems, TYPE_ORDER } from '../utils/timetable'
import Button, { IconButton } from '../components/ui/Button'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import ExportMenu from '../components/ui/ExportMenu'
import FilterBar from '../components/ui/FilterBar'
import PageHeader from '../components/ui/PageHeader'
import Segmented from '../components/ui/Segmented'
import ScheduleEntryForm from '../components/forms/ScheduleEntryForm'
import { DayStrip, DayTimeline } from '../components/timetable/DayView'
import ListView from '../components/timetable/ListView'
import NextSession from '../components/timetable/NextSession'
import SessionDetails from '../components/timetable/SessionDetails'
import WeekGrid from '../components/timetable/WeekGrid'

const VIEWS = [{ value: 'jour', label: 'Jour' }, { value: 'semaine', label: 'Semaine' }, { value: 'liste', label: 'Liste' }]
// Ces filtres désignent une ressource unique : un créneau y est réellement libre ou occupé.
const RESOURCE_KEYS = ['groupId', 'teacherId', 'roomId']
const CONTENT_KEYS = ['courseId', 'type']
const PARAMS = { enseignant: 'teacherId', salle: 'roomId', groupe: 'groupId', matiere: 'courseId' }

export default function Timetable() {
  const { data, saveEntry, deleteEntry } = useData()
  const { user } = useAuth()
  const lookup = useLookup()
  const isDesktop = useIsDesktop()
  const now = useNow()
  const canManage = canManageAcademicData(user?.role)
  const isTeacher = user?.role === ROLES.TEACHER && Boolean(user?.teacherId)

  const [params, setParams] = useSearchParams()
  const [filters, setFilters] = useStoredState('planning-filtres', isTeacher ? { teacherId: user.teacherId } : {})
  const [search, setSearch] = useStoredState('planning-recherche', '')
  const [views, setViews] = useStoredState('planning-vue', { mobile: 'jour', desktop: 'semaine' }, 'local')
  const [weekStart, setWeekStart] = useState(() => weekStartOf(new Date()))
  const [selectedDay, setSelectedDay] = useState(() => dayIndexOf(new Date()) % 6)
  const [form, setForm] = useState(null)
  const [opened, setOpened] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const view = views[isDesktop ? 'desktop' : 'mobile']
  const term = useDebouncedValue(search)

  // Liens entrants (tableau de bord, enseignants, salles…) : ?enseignant=… ouvre le planning filtré.
  useEffect(() => {
    const incoming = Object.fromEntries(Object.entries(PARAMS).filter(([name]) => params.get(name)).map(([name, key]) => [key, params.get(name)]))
    const create = params.get('nouveau') === '1'
    if (!Object.keys(incoming).length && !create) return
    if (Object.keys(incoming).length) { setFilters(incoming); setSearch('') }
    if (create && canManage) setForm({ initial: {} })
    setParams({}, { replace: true })
  }, [params, setParams, setFilters, setSearch, canManage])

  const defs = useMemo(() => [
    { key: 'levelCode', label: 'Niveau', get: (i) => i.levelCode, order: (data.levels?.length ? [...data.levels].sort((a, b) => a.order - b.order) : LEVELS).map((l) => l.code) },
    { key: 'specialtyCode', label: 'Filière', allLabel: 'Toutes', get: (i) => i.specialtyCode },
    { key: 'semester', label: 'Semestre', get: (i) => i.semester },
    { key: 'groupId', label: 'Groupe', allLabel: 'Tous les groupes', get: (i) => i.groupId, optionLabel: (id) => lookup.group(id)?.name ?? 'Groupe supprimé' },
    { key: 'courseId', label: 'Matière', allLabel: 'Toutes', get: (i) => i.courseId, optionLabel: (id) => lookup.courseLabel(id) || 'Matière supprimée' },
    { key: 'teacherId', label: 'Enseignant', get: (i) => i.teacherId, optionLabel: (id) => lookup.teacherName(id) },
    { key: 'roomId', label: 'Salle', allLabel: 'Toutes', get: (i) => i.roomId, optionLabel: (id) => lookup.room(id)?.name ?? 'Salle supprimée' },
    { key: 'type', label: 'Type', get: (i) => i.type, order: TYPE_ORDER },
  ], [data.levels, lookup])

  const sessions = useMemo(() => buildSessions(data), [data])
  const dated = useMemo(() => buildDatedItems(data, weekStart), [data, weekStart])
  const all = useMemo(() => sortItems([...sessions, ...dated]), [sessions, dated])
  const source = useMemo(() => buildFilterSource(data, all), [data, all])
  // « Examen » reste sélectionné en changeant de semaine, même si celle-ci n’en contient pas.
  const active = useMemo(() => ({ ...reconcileFilters(source, defs.filter((d) => d.key !== 'type'), filters), ...(filters.type ? { type: filters.type } : {}) }), [source, defs, filters])

  // 1. Périmètre : les réservations réelles. 2. Résultats : ce que la recherche laisse visible.
  const scope = useMemo(() => applyFilters(all, defs.filter((d) => !CONTENT_KEYS.includes(d.key)), active), [all, defs, active])
  const visible = useMemo(() => searchItems(applyFilters(scope, defs, active), term), [scope, defs, active, term])
  const visibleSessions = useMemo(() => visible.filter((i) => i.kind === 'session'), [visible])
  const occupied = useMemo(() => {
    const shown = new Set(visible)
    const map = new Map()
    for (const item of scope) {
      if (item.period === undefined) continue
      const key = `${item.day}-${item.period}`
      const slot = map.get(key) ?? { total: 0, hidden: 0 }
      slot.total += 1
      if (!shown.has(item)) slot.hidden += 1
      map.set(key, slot)
    }
    return map
  }, [scope, visible])

  const next = useMemo(() => findNextSession(visibleSessions, now), [visibleSessions, now])
  const counts = useMemo(() => visible.reduce((acc, i) => ({ ...acc, [i.day]: (acc[i.day] ?? 0) + 1 }), {}), [visible])
  const filtered = countActive(defs, active) > 0 || Boolean(term)
  const hasResource = RESOURCE_KEYS.some((key) => active[key])
  const date = addDays(weekStart, selectedDay)
  const dayItems = visible.filter((i) => i.day === selectedDay)
  const freePeriods = canManage && hasResource ? PERIODS.filter((p) => !occupied.get(`${selectedDay}-${p.id}`)) : []

  const records = visibleSessions.map((i) => i.record)
  const scopeName = active.groupId ? lookup.group(active.groupId)?.name : active.teacherId ? lookup.teacherName(active.teacherId) : active.roomId ? lookup.room(active.roomId)?.name : 'Tous les groupes'
  const formats = [
    { label: 'PDF', hint: 'Grille à imprimer', icon: FileText, run: () => exportWeeklyGrid(records, data, `Emploi du temps — ${scopeName}`, 'emploi-du-temps.pdf') },
    { label: 'Excel', hint: 'Liste des séances', icon: FileSpreadsheet, run: () => exportExcelSchedule(records, data, 'emploi-du-temps.xlsx') },
    { label: 'Google Sites', hint: 'Fichier CSV à importer', icon: Globe, run: () => exportGoogleSitesCsv(records, data, 'emploi-du-temps.csv'), done: 'Importez-le ensuite dans Google Sheets ou Google Sites.' },
  ]

  const shiftWeek = (delta) => setWeekStart((current) => addDays(current, delta * 7))
  const goToday = () => { setWeekStart(weekStartOf(now)); setSelectedDay(dayIndexOf(now) % 6) }
  const isCurrentWeek = isSameDay(weekStart, weekStartOf(now))
  const setView = (value) => setViews((current) => ({ ...current, [isDesktop ? 'desktop' : 'mobile']: value }))
  const resetFilters = () => { setFilters({}); setSearch('') }

  const openAdd = (day = selectedDay, period = 0) => setForm({ initial: { ...active, day, period } })
  const openEdit = (item) => { setOpened(null); setForm({ entry: item.record }) }
  const openDelete = (item) => { setOpened(null); setDeleteTarget(item) }
  const checkMove = useCallback((item, day, period) => checkScheduleEntry({ ...item.record, day, period }, data), [data])
  const move = (item, day, period) => saveEntry({ ...item.record, day, period }, `${item.title} · ${item.groupName} → ${DAYS[day].label} ${PERIODS[period].code}`)

  const exportMenu = (compact) => <ExportMenu compact={compact} formats={formats} disabled={!records.length} />

  return (
    <>
      <PageHeader
        title="Emploi du temps" subtitle="Les séances se répètent chaque semaine. Les examens et événements s’affichent à leur date."
        actions={isDesktop && <>{exportMenu(false)}{canManage && <Button onClick={() => openAdd()}><Plus size={16} aria-hidden="true" /> Nouvelle séance</Button>}</>}
      />
      <div className="space-y-4 p-4 lg:px-8 lg:pt-5">
        <NextSession next={next} onOpen={setOpened} personal={isTeacher && active.teacherId === user.teacherId} />

        <FilterBar
          search={search} onSearch={setSearch} searchPlaceholder={isDesktop ? 'Matière, enseignant, salle…' : 'Rechercher…'}
          defs={defs} source={source} state={active} onChange={setFilters}
          resultLabel={`${plural(visible.length, 'résultat')} cette semaine`}
        />

        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <div className="flex w-full items-center gap-1 sm:w-auto">
            <IconButton label="Semaine précédente" icon={ChevronLeft} variant="secondary" onClick={() => shiftWeek(-1)} />
            <IconButton label="Semaine suivante" icon={ChevronRight} variant="secondary" onClick={() => shiftWeek(1)} />
            <p aria-live="polite" className="min-w-0 flex-1 px-2 leading-tight sm:flex-none">
              <span className="block font-semibold sm:inline lg:text-base">{weekRangeLabel(weekStart, isDesktop)}</span>
              <span className="block text-xs text-muted sm:ml-2 sm:inline sm:text-sm">Semaine {weekNumberOf(weekStart)}{!isDesktop && ` · ${weekStart.getFullYear()}`}</span>
            </p>
            <Button variant="secondary" className="px-3" onClick={goToday} disabled={isCurrentWeek && (view !== 'jour' || selectedDay === dayIndexOf(now) % 6)}>Aujourd’hui</Button>
          </div>
          <div className="flex w-full gap-2 sm:ml-auto sm:w-auto">
            <Segmented label="Affichage" value={view} onChange={setView} options={VIEWS} className="flex-1" />
            {!isDesktop && exportMenu(true)}
          </div>
        </div>

        {view === 'jour' && (
          <>
            <DayStrip weekStart={weekStart} now={now} selected={selectedDay} onSelect={setSelectedDay} onShiftWeek={shiftWeek} counts={counts} />
            <DayTimeline
              items={dayItems} date={date} now={now} onOpen={setOpened} filtered={filtered}
              freePeriods={freePeriods} onAdd={(period) => openAdd(selectedDay, period)}
              emptyAction={filtered && <button type="button" className="link min-h-11" onClick={resetFilters}>Réinitialiser les filtres</button>}
            />
          </>
        )}
        {view === 'semaine' && (
          <WeekGrid
            items={visible} weekStart={weekStart} now={now} onOpen={setOpened}
            hiddenAt={(day, period) => occupied.get(`${day}-${period}`)?.hidden ?? 0}
            exclusive={hasResource} canAdd={canManage} canMove={canManage && isDesktop} onAdd={openAdd} onMove={move} checkMove={checkMove}
          />
        )}
        {view === 'liste' && <ListView items={visible} weekStart={weekStart} now={now} onOpen={setOpened} filtered={filtered} onReset={resetFilters} />}
      </div>

      {canManage && !isDesktop && (
        <button type="button" onClick={() => openAdd()} aria-label="Nouvelle séance" className="fixed bottom-[calc(var(--nav-h)+1rem)] right-4 z-20 grid h-14 w-14 place-items-center rounded-2xl bg-primary text-white shadow-pop active:scale-95">
          <Plus size={24} aria-hidden="true" />
        </button>
      )}

      <SessionDetails item={opened} weekStart={weekStart} data={data} canManage={canManage} onClose={() => setOpened(null)} onEdit={openEdit} onDelete={openDelete} />
      <ScheduleEntryForm open={Boolean(form)} entry={form?.entry} initial={form?.initial} onClose={() => setForm(null)} />
      <ConfirmDialog
        open={Boolean(deleteTarget)} title="Supprimer cette séance ?"
        message={deleteTarget ? `« ${deleteTarget.title} » (${deleteTarget.groupName}, ${DAYS[deleteTarget.day]?.label} ${deleteTarget.start}) sera retirée de toutes les semaines.` : ''}
        onConfirm={async () => { await deleteEntry(deleteTarget.id, `${lookup.courseLabel(deleteTarget.courseId)} · ${deleteTarget.groupName}`); setDeleteTarget(null) }}
        onClose={() => setDeleteTarget(null)}
      />
    </>
  )
}
