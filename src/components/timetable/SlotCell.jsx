import React from 'react'
import CourseCard from './CourseCard'

export default function SlotCell({ day, period, entries = [], lookup, onAdd, onEntryClick, readOnly = false }) {
  const hasEntries = entries.length > 0
  return (
    <td
      className={`border-r border-b border-line p-1.5 align-middle last:border-r-0 ${
        hasEntries ? 'bg-busy-bg' : 'bg-free-bg'
      }`}
    >
      <div className="flex min-h-[42px] flex-col justify-center gap-1">
        {hasEntries ? (
          entries.map((entry) => (
            <CourseCard
              key={entry.id}
              entry={entry}
              course={lookup.course(entry.courseId)}
              group={lookup.group(entry.groupId)}
              room={lookup.room(entry.roomId)}
              onClick={() => onEntryClick?.(entry)}
            />
          ))
        ) : (
          <button
            type="button"
            disabled={readOnly}
            onClick={() => onAdd?.(day, period)}
            title={readOnly ? 'Créneau libre' : 'Cliquer pour ajouter une séance'}
            className="mx-auto rounded-full bg-free-pill px-2.5 py-1 text-[9px] font-bold text-free-text transition hover:brightness-95 disabled:cursor-default"
          >
            Libre
          </button>
        )}
      </div>
    </td>
  )
}
