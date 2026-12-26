import React from 'react'
import { Search } from 'lucide-react'

export default function PageHeader({ title, subtitle, search, onSearch, searchPlaceholder, actions = [] }) {
  return (
    <header className="flex min-h-[76px] flex-wrap items-center justify-between gap-3 border-b border-line bg-white px-4 py-3 sm:px-6">
      <div>
        <h1 className="text-[15px] font-extrabold tracking-[-0.3px] text-navy sm:text-[17px]">{title}</h1>
        <p className="mt-0.5 text-[10px] text-muted">{subtitle}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {search !== undefined && (
          <div className="relative">
            <Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={search}
              onChange={(e) => onSearch(e.target.value)}
              placeholder={searchPlaceholder ?? 'Rechercher...'}
              className="input h-9 w-40 pl-8 sm:w-44"
            />
          </div>
        )}
        {actions}
      </div>
    </header>
  )
}
