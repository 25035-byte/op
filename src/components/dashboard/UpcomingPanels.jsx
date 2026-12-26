import React from 'react'
import { ArrowRight, CalendarClock, ClipboardList } from 'lucide-react'
import { Link } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'
import Badge from '../ui/Badge'

export default function UpcomingPanels({ exams, events, lookup }) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <section className="surface p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-[12px] font-extrabold text-navy"><ClipboardList size={14} className="text-primary" /> Prochains examens</h2>
          <Link to="/examens" className="flex items-center gap-1 text-[10px] font-bold text-primary hover:underline">Voir tout <ArrowRight size={11} /></Link>
        </div>
        <div className="divide-y divide-line">
          {exams.map((e) => (
            <div key={e.id} className="flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0">
              <div className="min-w-0">
                <p className="truncate text-[11px] font-bold text-navy">{e.title}</p>
                <p className="text-[9px] text-muted">{lookup.group(e.groupId)?.name ?? ''} · {lookup.room(e.roomId)?.name ?? ''}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-[10px] font-bold text-[#46516a]">{format(parseISO(e.examDate), 'dd MMM', { locale: fr })}</p>
                <Badge tone="purple">{e.type}</Badge>
              </div>
            </div>
          ))}
          {exams.length === 0 && <p className="py-4 text-center text-[10px] text-muted">Aucun examen à venir.</p>}
        </div>
      </section>

      <section className="surface p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-[12px] font-extrabold text-navy"><CalendarClock size={14} className="text-export" /> Prochains événements</h2>
          <Link to="/evenements" className="flex items-center gap-1 text-[10px] font-bold text-primary hover:underline">Voir tout <ArrowRight size={11} /></Link>
        </div>
        <div className="divide-y divide-line">
          {events.map((e) => (
            <div key={e.id} className="flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0">
              <div className="min-w-0">
                <p className="truncate text-[11px] font-bold text-navy">{e.title}</p>
                <p className="text-[9px] text-muted">{e.location ?? ''} · {e.startTime}–{e.endTime}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-[10px] font-bold text-[#46516a]">{format(parseISO(e.eventDate), 'dd MMM', { locale: fr })}</p>
                <Badge tone="green">{e.category}</Badge>
              </div>
            </div>
          ))}
          {events.length === 0 && <p className="py-4 text-center text-[10px] text-muted">Aucun événement à venir.</p>}
        </div>
      </section>
    </div>
  )
}
