import React from 'react'
import { Plus } from 'lucide-react'
import CourseCard from './CourseCard'

export default function SlotCell({ day, period, entries = [], lookup, onAdd, onEntryClick, readOnly = false }) {
  const hasEntries = entries.length > 0
  return (
    <td className={`border-r border-b border-line p-1.5 align-top last:border-r-0 ${hasEntries ? 'bg-surface' : 'bg-subtle-card'}`}>
      <div className="flex min-h-[52px] flex-col gap-1">
        {hasEntries ? (
          entries.map((entry) => (
            <CourseCard
              key={entry.id}
              entry={entry}
              course={lookup.course(entry.courseId)}
              group={lookup.group(entry.groupId)}
              room={lookup.room(entry.roomId)}
              teacherName={lookup.teacherName(entry.teacherId)}
              onClick={() => onEntryClick?.(entry)}
            />
          ))
        ) : !readOnly ? (
          <button
            type="button"
            onClick={() => onAdd?.(day, period)}
            title="Ajouter une séance"
            aria-label="Ajouter une séance"
            className="flex min-h-[44px] w-full items-center justify-center rounded-control border border-dashed border-transparent text-muted opacity-40 transition hover:border-primary/40 hover:bg-primary-light hover:text-primary hover:opacity-100 focus-visible:opacity-100"
          >
            <Plus size={16} />
          </button>
        ) : (
          <div className="min-h-[44px]" />
        )}
      </div>
    </td>
  )
}
