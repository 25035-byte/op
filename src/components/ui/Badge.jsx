import React from 'react'

const TONES = {
  green: 'bg-free-pill text-free-text',
  red: 'bg-busy-bg text-busy-accent',
  purple: 'bg-primary-light text-primary',
  grey: 'bg-[#eef1f6] text-[#59657a]',
  amber: 'bg-amber-50 text-amber-700',
}

export default function Badge({ tone = 'grey', children, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[9px] font-bold ${TONES[tone] ?? TONES.grey} ${className}`}>
      {children}
    </span>
  )
}
