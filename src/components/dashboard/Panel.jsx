import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

export default function Panel({ title, to, linkLabel = 'Voir tout', children, className = '' }) {
  return (
    <section className={`panel min-w-0 ${className}`}>
      <div className="flex min-h-12 items-center justify-between gap-3 px-4 pt-1.5 lg:px-5">
        <h2 className="section-title">{title}</h2>
        {to && <Link to={to} aria-label={`${linkLabel} : ${title}`} className="link -mr-2 inline-flex min-h-11 shrink-0 items-center px-2">{linkLabel}</Link>}
      </div>
      <div className="px-2 pb-2 lg:px-3">{children}</div>
    </section>
  )
}

/** Ligne cliquable : repère à gauche (heure, date), texte, puis étiquette. */
export function Row({ to, lead, sub, title, text, badge, bar }) {
  return (
    <li>
      <Link to={to} className="flex min-h-14 items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-subtle active:bg-subtle">
        {bar && <span className={`w-[3px] self-stretch rounded-full ${bar}`} aria-hidden="true" />}
        {lead && <span className="min-w-[3.4rem] shrink-0 whitespace-nowrap tabular-nums"><span className="block font-semibold">{lead}</span><span className="block text-[13px] text-muted">{sub}</span></span>}
        <span className="min-w-0 flex-1"><span className="block break-words font-medium">{title}</span>{text && <span className="block break-words text-[13px] text-muted">{text}</span>}</span>
        {badge}
        <ChevronRight size={16} className="shrink-0 text-line-strong" aria-hidden="true" />
      </Link>
    </li>
  )
}

export const Quiet = ({ children }) => <p className="px-2 pb-4 pt-2 text-muted">{children}</p>
