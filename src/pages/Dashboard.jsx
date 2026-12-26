import React, { useMemo } from 'react'
import { BookOpen, Building2, CalendarCheck, ClipboardList, GraduationCap, History, Users } from 'lucide-react'
import { formatDistanceToNow, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'
import { useData } from '../context/DataContext'
import { useLookup } from '../hooks/useLookup'
import { getEntriesForDayPeriod } from '../services/scheduleService'
import { currentWeekInfo, DAYS } from '../constants/academic'
import { usePeriods } from '../hooks/usePeriods'
import PageHeader from '../components/ui/PageHeader'
import StatCard from '../components/dashboard/StatCard'
import DashboardCharts from '../components/dashboard/DashboardCharts'
import UpcomingPanels from '../components/dashboard/UpcomingPanels'
import Badge from '../components/ui/Badge'

export default function Dashboard() {
  const { data } = useData()
  const lookup = useLookup()
  const periods = usePeriods()
  const week = currentWeekInfo()

  const entries = data?.scheduleEntries ?? []
  const rooms = data?.rooms ?? []
  const today = new Date().toISOString().slice(0, 10)
  const upcomingExams = useMemo(() => (data?.examinations ?? []).filter((e) => e.examDate >= today).sort((a, b) => a.examDate.localeCompare(b.examDate)).slice(0, 4), [data?.examinations, today])
  const upcomingEvents = useMemo(() => (data?.events ?? []).filter((e) => e.eventDate >= today).sort((a, b) => a.eventDate.localeCompare(b.eventDate)).slice(0, 4), [data?.events, today])

  const slotSample = getEntriesForDayPeriod(entries, 0, 0)
  const occupiedNow = new Set(slotSample.map((e) => e.roomId)).size
  const activities = [...(data?.activityLogs ?? [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6)

  return (
    <>
      <PageHeader
        title="Tableau de bord"
        subtitle={`Vue d’ensemble de la gestion académique · ${week.label} · ${data?.academicYear ?? '2026–2027'}`}
      />

      <div className="space-y-4 p-4 sm:p-5">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard label="Enseignants" value={data?.teachers?.length ?? 0} icon={Users} tone="purple" hint="Corps pédagogique actif" />
          <StatCard label="Étudiants" value={data?.students?.length ?? 0} icon={GraduationCap} tone="blue" hint="Inscrits toutes filières" />
          <StatCard label="Salles & Labos" value={rooms.length} icon={Building2} tone="green" hint={`${rooms.filter((r) => r.kind === 'Laboratoire').length} laboratoires`} />
          <StatCard label="Séances planifiées" value={entries.length} icon={BookOpen} tone="purple" hint={`${DAYS.length * periods.length} créneaux / semaine`} />
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard label="Salles disponibles" value={rooms.length - occupiedNow} icon={CalendarCheck} tone="green" hint={`Lundi ${periods[0]?.code ?? "P1"}`} />
          <StatCard label="Salles occupées" value={occupiedNow} icon={Building2} tone="red" hint={`Lundi ${periods[0]?.code ?? "P1"}`} />
          <StatCard label="Examens à venir" value={(data?.examinations ?? []).filter((e) => e.examDate >= today).length} icon={ClipboardList} tone="amber" hint="Partiels, finaux, rattrapages" />
          <StatCard label="Événements à venir" value={(data?.events ?? []).filter((e) => e.eventDate >= today).length} icon={CalendarCheck} tone="blue" hint="Soutenances & conférences" />
        </div>

        <DashboardCharts entries={entries} />
        <UpcomingPanels exams={upcomingExams} events={upcomingEvents} lookup={lookup} />

        <section className="surface p-4">
          <div className="mb-3 flex items-center gap-2">
            <History size={15} className="text-primary" />
            <h2 className="text-[12px] font-extrabold text-navy">Activité récente</h2>
          </div>
          <div className="divide-y divide-line">
            {activities.map((a) => (
              <div key={a.id} className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0">
                <div className="flex items-center gap-2.5">
                  <Badge tone={a.action === 'Suppression' ? 'red' : 'purple'}>{a.action}</Badge>
                  <span className="text-[11px] font-semibold text-ink">{a.entityLabel}</span>
                  <span className="hidden text-[9px] text-muted sm:inline">par {a.actor}</span>
                </div>
                <span className="shrink-0 text-[9px] text-muted">
                  {formatDistanceToNow(parseISO(a.createdAt), { addSuffix: true, locale: fr })}
                </span>
              </div>
            ))}
            {activities.length === 0 && <p className="py-4 text-center text-[10px] text-muted">Aucune activité enregistrée.</p>}
          </div>
        </section>
      </div>
    </>
  )
}
