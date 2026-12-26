import React from 'react'
import { MapPin } from 'lucide-react'

export default function CourseCard({ entry, course, group, room, onClick, compact = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title="Cliquer pour voir ou modifier ce créneau"
      className="booking group w-full rounded-[7px] border border-[#d9e1ee] bg-white px-2 py-1.5 text-left shadow-[0_2px_5px_rgba(45,60,90,.04)] transition-colors hover:border-primary-accent"
    >
      <div className="flex items-start justify-between gap-1">
        <span className="truncate text-[9px] font-extrabold text-[#46516a]">{group?.name ?? 'Groupe'}</span>
        <span className="shrink-0 rounded bg-primary-light px-1 py-0.5 text-[8px] font-bold text-primary">
          {entry.sessionType}
        </span>
      </div>
      {!compact && (
        <p className="mt-0.5 truncate text-[10px] font-bold text-[#26334a]">
          {course ? `${course.code} – ${course.name}` : 'Cours'}
        </p>
      )}
      <div className="mt-0.5 flex items-center gap-1 truncate text-[9px] text-[#718096]">
        <MapPin size={10} className="shrink-0" />
        <span className="truncate">{room?.name ?? 'Salle'}</span>
      </div>
    </button>
  )
}
