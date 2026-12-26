import React from 'react'

export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      {Icon && <div className="mb-3 rounded-xl bg-primary-light p-3 text-primary"><Icon size={20} /></div>}
      <p className="text-[12px] font-bold text-navy">{title}</p>
      {description && <p className="mt-1 max-w-sm text-[10px] text-muted">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
