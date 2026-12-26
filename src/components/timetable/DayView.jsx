import { useRef } from 'react'
import { addDays, format, isSameDay } from 'date-fns'
import { fr } from 'date-fns/locale'
import { CalendarCheck2, Plus } from 'lucide-react'
import { DAYS } from '../../constants/academic'
import { formatDuration } from '../../utils/dates'
import { plural } from '../../utils/text'
import { sessionStatus } from '../../utils/timetable'
import Button from '../ui/Button'
import { EmptyState } from '../ui/States'
import SessionCard from './SessionCard'

export function DayStrip({ weekStart, now, selected, onSelect, onShiftWeek, counts }) {
  const touch = useRef(null)
  return (
    <div
      role="group" aria-label="Choisir un jour (glisser pour changer de semaine)"
      className="no-scrollbar -mx-4 flex touch-pan-y gap-1 overflow-x-auto px-4 lg:mx-0 lg:gap-2 lg:px-0"
      onTouchStart={(e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY } }}
      onTouchEnd={(e) => {
        if (!touch.current) return
        const dx = e.changedTouches[0].clientX - touch.current.x
        const dy = e.changedTouches[0].clientY - touch.current.y
        touch.current = null
        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) onShiftWeek(dx < 0 ? 1 : -1)
      }}
    >
      {DAYS.map((day) => {
        const date = addDays(weekStart, day.id)
        const active = selected === day.id
        const isToday = isSameDay(date, now)
        return (
          <button
            key={day.id} type="button" aria-pressed={active} aria-current={isToday ? 'date' : undefined} onClick={() => onSelect(day.id)}
            aria-label={`${format(date, 'EEEE d MMMM', { locale: fr })}${isToday ? ', aujourd’hui' : ''}, ${plural(counts[day.id] ?? 0, 'élément')}`}
            className={`flex min-h-[4.25rem] min-w-[2.9rem] flex-1 flex-col items-center justify-center gap-0.5 rounded-xl border transition-colors ${
              active ? 'border-primary bg-primary text-white' : isToday ? 'border-primary-ink bg-surface text-primary-ink' : 'border-line bg-surface text-muted hover:border-line-strong'}`}
          >
            <span className="text-xs font-medium">{day.short}</span>
            <span className={`text-lg font-semibold leading-6 tabular-nums ${active || isToday ? '' : 'text-ink'}`}>{date.getDate()}</span>
            <span className={`h-1 w-1 rounded-full ${counts[day.id] ? 'bg-current' : 'bg-transparent'}`} />
          </button>
        )
      })}
    </div>
  )
}

function StatusLine({ status }) {
  if (!status || status.state === 'past') return null
  if (status.state === 'upcoming') return <span className="mt-2.5 block font-medium text-ink">Commence dans {formatDuration(status.minutes)}</span>
  return (
    <span className="mt-2.5 block font-medium text-ink">
      En cours, encore {formatDuration(status.minutes)}
      <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-ink/15"><span className="block h-full rounded-full bg-primary" style={{ width: `${Math.round(status.progress * 100)}%` }} /></span>
    </span>
  )
}

export function DayTimeline({ items, date, now, onOpen, freePeriods = [], onAdd, emptyAction, filtered }) {
  return (
    <section aria-label={format(date, 'EEEE d MMMM yyyy', { locale: fr })}>
      <h2 className="section-title mb-3 first-letter:uppercase">{format(date, 'EEEE d MMMM', { locale: fr })}</h2>
      {items.length === 0 ? (
        <EmptyState
          className="panel" icon={CalendarCheck2} title="Aucune séance ce jour" action={emptyAction}
          description={filtered ? 'Rien ne correspond à vos filtres. Essayez un autre jour ou réinitialisez les filtres.' : 'La journée est libre. Consultez un autre jour dans la barre ci-dessus.'}
        />
      ) : (
        <ol className="relative space-y-3 lg:max-w-3xl">
          {items.map((item) => {
            const status = sessionStatus(item, date, now)
            const isCurrent = status?.state === 'current'
            return (
              <li key={`${item.kind}-${item.id}`} className="grid grid-cols-[3.4rem_minmax(0,1fr)] gap-2.5 lg:grid-cols-[4.5rem_minmax(0,1fr)] lg:gap-4">
                <div className="pt-3 text-right tabular-nums">
                  <p className={`text-[17px] font-semibold leading-5 ${isCurrent ? 'text-primary-ink' : status?.state === 'past' ? 'text-muted' : ''}`}>{item.start}</p>
                  <p className="text-[13px] text-muted">{item.end}</p>
                  {status?.state === 'past' && <p className="text-xs text-muted">Terminé</p>}
                </div>
                <div className={isCurrent ? 'rounded-lg ring-2 ring-primary ring-offset-2 ring-offset-canvas' : ''}>
                  <SessionCard item={item} onOpen={onOpen} showTime={false} status={<StatusLine status={status} />} />
                </div>
              </li>
            )
          })}
        </ol>
      )}
      {freePeriods.length > 0 && (
        <div className="mt-5">
          <p className="mb-2 text-muted">Créneaux disponibles</p>
          <div className="flex flex-wrap gap-2">
            {freePeriods.map((p) => <Button key={p.id} variant="secondary" aria-label={`Ajouter une séance à ${p.label}`} onClick={() => onAdd(p.id)}><Plus size={15} aria-hidden="true" /><span className="tabular-nums">{p.label}</span></Button>)}
          </div>
        </div>
      )}
    </section>
  )
}
