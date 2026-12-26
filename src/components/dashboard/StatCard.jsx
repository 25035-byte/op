import React from 'react'

export default function StatCard({ label, value, icon: Icon, tone = 'purple', hint }) {
  const tones = {
    purple: 'bg-primary-light text-primary',
    green: 'bg-free-pill text-free-text',
    red: 'bg-busy-bg text-busy-accent',
    blue: 'bg-sky-50 text-sky-700',
    amber: 'bg-amber-50 text-amber-700',
  }
  return (
    <div className="surface flex items-start justify-between gap-3 p-4">
      <div>
        <p className="text-[10px] font-semibold text-muted">{label}</p>
        <p className="mt-1 text-[22px] font-extrabold leading-none tracking-tight text-navy">{value}</p>
        {hint && <p className="mt-1.5 text-[9px] text-muted">{hint}</p>}
      </div>
      {Icon && <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${tones[tone] ?? tones.purple}`}><Icon size={15} /></div>}
    </div>
  )
}
