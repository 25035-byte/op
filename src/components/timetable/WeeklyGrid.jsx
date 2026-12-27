import React from 'react'
import { DAYS, PERIODS } from '../../constants/academic'
import SlotCell from './SlotCell'

export default function WeeklyGrid({
  entries = [],
  lookup,
  onAdd,
  onEntryClick,
  readOnly = false,
  periods = PERIODS,
  filterFn,
  emptyMessage = 'Aucun créneau ne correspond à votre recherche.',
}) {
  const visibleEntries = filterFn ? entries.filter(filterFn) : entries
  const match = (day, period) =>
    visibleEntries.filter((e) => Number(e.day) === Number(day) && Number(e.period) === Number(period))

  return (
    <div className="table-scroll overflow-x-auto rounded-xl border border-line bg-white shadow-card">
      <table className="w-full min-w-[760px] table-fixed border-separate border-spacing-0">
        <thead>
          <tr>
            <th className="th-cell sticky left-0 top-0 z-20 w-[92px] border-r border-line rounded-tl-xl">Créneau</th>
            {DAYS.map((day) => (
              <th key={day.id} className="th-cell sticky top-0 z-10 border-r border-line last:border-r-0">
                {day.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {periods.map((period) => (
            <tr key={period.id}>
              <td className="sticky left-0 z-10 rounded-bl-xl border-r border-b border-line bg-subtle-card px-2.5 py-2 text-left align-middle">
                <div className="slot-time">
                  <strong className="block text-[10px] font-extrabold text-[#354157]">{period.code}</strong>
                  <small className="block text-[9px] text-[#8a94a4]">{period.label}</small>
                </div>
              </td>
              {DAYS.map((day) => (
                <SlotCell
                  key={day.id}
                  day={day.id}
                  period={period.id}
                  entries={match(day.id, period.id)}
                  lookup={lookup}
                  onAdd={onAdd}
                  onEntryClick={onEntryClick}
                  readOnly={readOnly}
                />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {filterFn && visibleEntries.length === 0 && (
        <p className="border-t border-line py-5 text-center text-[12px] text-muted">{emptyMessage}</p>
      )}
    </div>
  )
}
