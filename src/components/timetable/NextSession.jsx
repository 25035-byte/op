import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { MapPin } from 'lucide-react'
import { formatDuration } from '../../utils/dates'
import { plural } from '../../utils/text'

/** Réponse immédiate à « quelle est ma prochaine séance, quand et où ? » */
export default function NextSession({ next, onOpen, personal }) {
  if (!next) return null
  const { session, date, offset, isCurrent, minutes, parallel } = next
  const when = offset === 0 ? 'Aujourd’hui' : offset === 1 ? 'Demain' : format(date, 'EEEE d MMMM', { locale: fr })
  return (
    <button
      type="button" onClick={() => onOpen({ ...session, openedDate: date })} aria-haspopup="dialog"
      className="panel flex w-full flex-wrap items-center justify-between gap-x-6 gap-y-1.5 px-4 py-3.5 text-left lg:py-2.5 transition-colors hover:border-line-strong"
    >
      <span className="min-w-0 lg:flex lg:flex-wrap lg:items-baseline lg:gap-x-3">
        <span className="block font-medium text-primary-ink">
          {isCurrent ? `En cours, encore ${formatDuration(minutes)}` : `${personal ? 'Votre prochaine séance' : 'Prochaine séance'}${minutes < 24 * 60 ? `, dans ${formatDuration(minutes)}` : ''}`}
        </span>
        <span className="mt-0.5 block break-words text-[17px] lg:text-[15px] font-semibold leading-snug">{session.title}</span>
        <span className="block break-words text-muted">{[session.groupName, !personal && session.teacherName].filter(Boolean).join(' · ')}{parallel > 0 && ` · et ${plural(parallel, 'autre')} au même horaire`}</span>
      </span>
      <span className="flex flex-wrap items-center gap-x-4 gap-y-1 font-semibold">
        <span className="tabular-nums"><span className="inline-block first-letter:uppercase">{when}</span> · {session.start}–{session.end}</span>
        <span className="flex items-center gap-1.5"><MapPin size={16} className="text-primary-ink" aria-hidden="true" />{session.roomName}</span>
      </span>
    </button>
  )
}
