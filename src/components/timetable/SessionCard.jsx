import { memo } from 'react'
import { Clock, MapPin, UserRound, Users } from 'lucide-react'
import { TYPE_TONES } from '../../utils/timetable'

export const TONE_CLASSES = {
  primary: 'border-primary-line bg-primary-soft border-l-primary',
  success: 'border-success-line bg-success-soft border-l-success',
  warning: 'border-warning-line bg-warning-soft border-l-warning',
  danger: 'border-danger-line bg-danger-soft border-l-danger',
  info: 'border-info-line bg-info-soft border-l-info',
}
export const INK_CLASSES = {
  primary: 'text-primary-ink', success: 'text-success-ink', warning: 'text-warning-ink', danger: 'text-danger-ink', info: 'text-info-ink',
}

function Meta({ icon: Icon, children }) {
  if (!children) return null
  return <span className="flex items-start gap-1.5"><Icon size={14} className="mt-[.2em] shrink-0 opacity-75" aria-hidden="true" /><span className="min-w-0 break-words">{children}</span></span>
}

/** Carte d’une séance. `dense` : grille hebdomadaire ; sinon : vue Jour et Liste. */
function SessionCard({ item, onOpen, dense = false, brief = false, draggable = false, dragging = false, onDragStart, onDragEnd, status, showTime = true }) {
  const tone = TYPE_TONES[item.type] ?? 'primary'
  const type = item.kind === 'session' || item.category === item.type ? item.type : `${item.type === 'Examen' ? 'Examen · ' : ''}${item.category}`
  return (
    <button
      type="button" onClick={() => onOpen(item)} aria-haspopup="dialog"
      draggable={draggable} onDragStart={onDragStart} onDragEnd={onDragEnd}
      className={`block w-full min-w-0 rounded-md border border-l-[3px] text-left transition-[border-color,opacity,box-shadow] hover:shadow-pop ${TONE_CLASSES[tone]} ${dense ? 'p-2 text-xs' : 'rounded-lg p-3.5'} ${draggable ? 'cursor-grab active:cursor-grabbing' : ''} ${dragging ? 'opacity-40' : ''}`}
    >
      <span className={`flex flex-wrap items-center justify-between gap-x-2 font-medium ${dense ? '' : 'text-[13px]'} ${INK_CLASSES[tone]}`}>
        <span>{type}</span>
        {item.code && <span className="tabular-nums">{item.code}</span>}
      </span>
      <span className={`mt-0.5 block break-words font-semibold leading-snug text-ink ${dense ? 'text-[13px]' : 'text-base'}`}>{item.title}</span>
      {dense ? (
        <span className="mt-1 block space-y-0.5 text-muted dark:text-ink/80">
          <span className="block font-medium tabular-nums text-ink">{item.start}–{item.end}</span>
          <span className="block break-words">{[item.roomName, !brief && item.groupName].filter(Boolean).join(' · ')}</span>
          {!brief && <span className="block break-words">{item.teacherName}</span>}
        </span>
      ) : (
        <span className="mt-1.5 grid gap-x-4 gap-y-1 text-muted dark:text-ink/80 min-[400px]:grid-cols-2">
          {showTime && <Meta icon={Clock}><span className="tabular-nums">{item.start}–{item.end}</span></Meta>}
          <Meta icon={MapPin}>{item.roomName}</Meta>
          <Meta icon={Users}>{item.groupName}</Meta>
          <Meta icon={UserRound}>{item.teacherName}</Meta>
        </span>
      )}
      {status}
    </button>
  )
}

export default memo(SessionCard)
