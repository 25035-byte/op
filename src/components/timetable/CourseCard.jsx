import React from 'react'
import { MapPin, User } from 'lucide-react'

const TYPE_STYLES = {
  Cours: 'border-primary/35 bg-primary-light/60 text-primary',
  TD: 'border-success/35 bg-success/10 text-success',
  TP: 'border-warning/35 bg-warning/10 text-warning',
  Examen: 'border-danger/40 bg-danger/10 text-danger',
  Événement: 'border-sky-500/40 bg-sky-500/10 text-sky-600 dark:text-sky-300',
}

export default function CourseCard({ entry, course, group, room, teacherName, onClick, compact = false }) {
  const style = TYPE_STYLES[entry.sessionType] ?? TYPE_STYLES.Cours
  return (
    <button
      type="button"
      onClick={onClick}
      title="Cliquer pour voir ou modifier ce créneau"
      className={`w-full rounded-[10px] border px-2.5 py-2 text-left shadow-sm transition duration-150 hover:brightness-[0.98] ${style}`}
    >
      <div className="flex items-start justify-between gap-1.5">
        <span className="min-w-0 truncate text-[10px] font-extrabold text-ink">{group?.name ?? 'Groupe'}</span>
        <span className="shrink-0 rounded-md bg-surface/80 px-1.5 py-0.5 text-[9px] font-bold">{entry.sessionType}</span>
      </div>
      {!compact && (
        <p className="mt-1 text-[11px] font-bold leading-snug text-ink" title={course ? `${course.code} – ${course.name}` : 'Cours'}>
          {course ? `${course.code} – ${course.name}` : 'Cours'}
        </p>
      )}
      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[9px] text-muted">
        {teacherName && <span className="inline-flex min-w-0 items-center gap-1 truncate"><User size={10} className="shrink-0" />{teacherName}</span>}
        <span className="inline-flex min-w-0 items-center gap-1 truncate"><MapPin size={10} className="shrink-0" />{room?.name ?? 'Salle'}</span>
      </div>
    </button>
  )
}
