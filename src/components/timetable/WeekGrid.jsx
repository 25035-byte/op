import { useMemo, useState } from 'react'
import { addDays, format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { Plus } from 'lucide-react'
import { DAYS, PERIODS } from '../../constants/academic'
import { timeToMinutes } from '../../utils/conflictDetection'
import { minutesOf, toISODate } from '../../utils/dates'
import { plural } from '../../utils/text'
import SessionCard from './SessionCard'

/** Trait de l’heure actuelle : dans le créneau en cours, sinon juste avant le prochain. */
function nowPosition(now) {
  const minutes = minutesOf(now)
  const period = PERIODS.find((p) => timeToMinutes(p.end) > minutes)
  if (!period || minutes < timeToMinutes(PERIODS[0].start) - 30) return null
  const start = timeToMinutes(period.start)
  return { period: period.id, ratio: Math.max(0, (minutes - start) / (timeToMinutes(period.end) - start)) }
}

export default function WeekGrid({ items, weekStart, now, hiddenAt, exclusive, canAdd, canMove, onAdd, onOpen, onMove, checkMove }) {
  const [drag, setDrag] = useState(null)
  const [over, setOver] = useState(null)
  const today = toISODate(now)
  const marker = nowPosition(now)
  const days = DAYS.map((day) => {
    const date = addDays(weekStart, day.id)
    return { ...day, date, isToday: toISODate(date) === today }
  })

  const { cells, agenda } = useMemo(() => {
    const map = new Map()
    const others = new Map()
    for (const item of items) {
      const target = item.period === undefined ? others : map
      const key = item.period === undefined ? item.day : `${item.day}-${item.period}`
      target.set(key, [...(target.get(key) ?? []), item])
    }
    return { cells: map, agenda: others }
  }, [items])

  const verdict = useMemo(() => {
    if (!drag || !over) return null
    if (drag.day === over.day && drag.period === over.period) return 'same'
    return checkMove(drag, over.day, over.period).length ? 'conflict' : 'ok'
  }, [drag, over, checkMove])

  const headCell = 'sticky top-0 z-20 border-b border-r border-line bg-surface px-2 py-2.5 text-center font-medium last:border-r-0'
  const sideCell = 'sticky left-0 z-10 border-b border-r border-line bg-surface px-2 py-3 text-left align-top font-normal'

  return (
    <div role="region" aria-label="Grille hebdomadaire" tabIndex={0} className="panel thin-scroll max-h-[72dvh] overflow-auto overscroll-x-contain lg:max-h-[calc(100dvh-7rem)] lg:min-h-[28rem]">
      <table className="w-full min-w-[62rem] table-fixed border-separate border-spacing-0 lg:min-w-[56rem]">
        <caption className="sr-only">Emploi du temps de la semaine du {format(weekStart, 'd MMMM yyyy', { locale: fr })}</caption>
        <thead>
          <tr>
            <th scope="col" className="sticky left-0 top-0 z-30 w-[4.75rem] border-b border-r border-line bg-surface"><span className="sr-only">Créneau</span></th>
            {days.map((day) => (
              <th key={day.id} scope="col" aria-current={day.isToday ? 'date' : undefined} className={headCell}>
                <span className={day.isToday ? 'text-primary-ink' : 'text-muted'}>{day.label}</span>
                <span className={`ml-1.5 inline-grid h-7 min-w-7 place-items-center rounded-full px-1 text-[15px] font-semibold tabular-nums ${day.isToday ? 'bg-primary text-white' : 'text-ink'}`}>{day.date.getDate()}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {agenda.size > 0 && (
            <tr>
              <th scope="row" className={`${sideCell} text-xs text-muted`}>Agenda</th>
              {days.map((day) => (
                <td key={day.id} className="border-b border-r border-line p-1.5 align-top last:border-r-0">
                  <div className="space-y-1.5">{(agenda.get(day.id) ?? []).map((item) => <SessionCard key={`${item.kind}-${item.id}`} item={item} dense brief onOpen={onOpen} />)}</div>
                </td>
              ))}
            </tr>
          )}
          {PERIODS.map((period) => (
            <tr key={period.id}>
              <th scope="row" className={sideCell}>
                <span className="block font-semibold tabular-nums">{period.start}</span>
                <span className="block text-xs tabular-nums text-muted">{period.end}</span>
                <span className="mt-1 block text-xs text-muted">{period.code}</span>
              </th>
              {days.map((day) => {
                const list = cells.get(`${day.id}-${period.id}`) ?? []
                const hidden = hiddenAt(day.id, period.id)
                const isOver = over?.day === day.id && over?.period === period.id
                const slot = `${day.label} ${period.label}`
                return (
                  <td
                    key={day.id}
                    onDragOver={drag ? (e) => { e.preventDefault(); if (!isOver) setOver({ day: day.id, period: period.id }) } : undefined}
                    onDrop={drag ? (e) => {
                      e.preventDefault()
                      const moved = drag
                      setDrag(null); setOver(null)
                      if (moved.day !== day.id || moved.period !== period.id) onMove(moved, day.id, period.id)
                    } : undefined}
                    className={`relative h-24 border-b border-r border-line p-1.5 align-top transition-colors last:border-r-0 ${day.isToday ? 'bg-primary-soft/35' : ''} ${
                      isOver && verdict === 'conflict' ? '!bg-danger-soft outline-dashed outline-2 -outline-offset-2 outline-danger' : ''} ${
                      isOver && verdict === 'ok' ? '!bg-success-soft outline-dashed outline-2 -outline-offset-2 outline-success' : ''}`}
                  >
                    {day.isToday && marker?.period === period.id && (
                      <span className="pointer-events-none absolute inset-x-0 z-[5] h-0.5 bg-danger" style={{ top: `${marker.ratio * 100}%` }}>
                        <span className="absolute -left-1 -top-[3px] h-2 w-2 rounded-full bg-danger" />
                        <span className="sr-only">Heure actuelle : {format(now, 'HH:mm')}</span>
                      </span>
                    )}
                    <div className="flex h-full flex-col gap-1.5">
                      {list.map((item) => (
                          <SessionCard
                            key={`${item.kind}-${item.id}`}
                            item={item} dense onOpen={onOpen} draggable={canMove && item.kind === 'session'} dragging={drag?.id === item.id}
                            onDragStart={(e) => { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', item.id); setDrag(item) }}
                            onDragEnd={() => { setDrag(null); setOver(null) }}
                          />
                      ))}
                      {hidden > 0 && <p className="px-1 text-xs text-muted">{plural(hidden, 'séance masquée', 'séances masquées')}</p>}
                      {canAdd && list.length === 0 && (hidden === 0 || !exclusive) && (
                        <button
                          type="button" onClick={() => onAdd(day.id, period.id)} aria-label={`Ajouter une séance, ${slot}`}
                          className="grid min-h-[3.75rem] w-full flex-1 place-items-center rounded-md border border-transparent text-line-strong transition-colors hover:border-dashed hover:border-primary-line hover:bg-primary-soft hover:text-primary-ink"
                        >
                          <Plus size={16} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
