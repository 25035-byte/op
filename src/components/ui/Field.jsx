import React from 'react'

export default function Field({ label, error, children, className = '' }) {
  return (
    <label className={`block ${className}`}>
      <span className="label">{label}</span>
      {children}
      {error && <span className="mt-1 block text-[10px] font-semibold text-busy-accent">{error.message}</span>}
    </label>
  )
}
