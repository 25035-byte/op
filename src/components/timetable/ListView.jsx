import { addDays, format, isSameDay } from 'date-fns'
import { fr } from 'date-fns/locale'
import { CalendarSearch } from 'lucide-react'
import { DAYS } from '../../constants/academic'
import { TYPE_TONES } from '../../utils/timetable'
import Badge from '../ui/Badge'
import { EmptyState } from '../ui/States'

const BARS = { primary: 'bg-primary', success: 'bg-success', warning: 'bg-warning', danger: 'bg-danger', info: 'bg-info' }

export default function ListView({ items, weekStart, now, onOpen, onReset, filtered }) {
  if (!items.length) {
    return (
      <EmptyState
        className="panel" icon={CalendarSearch} title="Aucun résultat cette semaine"
        description={filtered ? 'Modifiez votre recherche ou retirez un filtre.' : 'Aucune séance n’est planifiée.'}
        action={filtered && <button type="button" className="link min-h-11" onClick={onReset}>Réinitialiser les filtres</button>}
      />
    )
  }
  return (
    <div className="space-y-6">
      {DAYS.map((day) => {
        const list = items.filter((item) => item.day === day.id)
        if (!list.length) return null
        const date = addDays(weekStart, day.id)
        return (
          <section key={day.id} aria-labelledby={`jour-${day.id}`}>
            <h2 id={`jour-${day.id}`} className="section-title mb-2 flex items-center gap-2">
              <span className="first-letter:uppercase">{format(date, 'EEEE d MMMM', { locale: fr })}</span>
              {isSameDay(date, now) && <Badge tone="primary">Aujourd’hui</Badge>}
            </h2>
            <ul className="panel divide-y divide-line">
              {list.map((item) => {
                const tone = TYPE_TONES[item.type]
                return (
                  <li key={`${item.kind}-${item.id}`}>
                    <button type="button" aria-haspopup="dialog" onClick={() => onOpen(item)} className="grid w-full grid-cols-[3px_3.1rem_minmax(0,1fr)] items-stretch gap-3 px-3.5 py-3 text-left transition-colors hover:bg-subtle/60 lg:grid-cols-[3px_6.5rem_minmax(0,2fr)_minmax(0,1.3fr)_minmax(0,1.3fr)_minmax(0,1.2fr)_7rem] lg:items-center lg:gap-4">
                      <span className={`self-stretch rounded-full ${BARS[tone]}`} />
                      <span className="tabular-nums"><span className="block font-semibold lg:inline">{item.start}</span><span className="block text-[13px] text-muted lg:inline lg:text-sm"><span className="hidden lg:inline">–</span>{item.end}</span></span>
                      <span className="min-w-0">
                        <span className="block break-words font-semibold">{item.title}</span>
                        {item.code && <span className="text-muted">{item.code}</span>}
                        <span className="block break-words text-muted lg:hidden">{[item.roomName, item.groupName].filter(Boolean).join(' · ')}</span>
                        <span className="block break-words text-muted lg:hidden">{item.teacherName}</span>
                        <span className="mt-1.5 block lg:hidden"><Badge tone={tone}>{item.kind === 'session' ? item.type : item.category}</Badge></span>
                      </span>
                      <span className="hidden break-words text-muted lg:block">{item.groupName}</span>
                      <span className="hidden break-words text-muted lg:block">{item.teacherName}</span>
                      <span className="hidden break-words text-muted lg:block">{item.roomName}</span>
                      <span className="hidden text-right lg:block"><Badge tone={tone}>{item.kind === 'session' ? item.type : item.category}</Badge></span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
