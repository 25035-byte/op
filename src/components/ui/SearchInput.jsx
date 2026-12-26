import { Search, X } from 'lucide-react'

export default function SearchInput({ value, onChange, placeholder = 'Rechercher…', className = '' }) {
  return (
    <div role="search" className={`relative min-w-0 ${className}`}>
      <Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
      <input
        type="text" inputMode="search" enterKeyHint="search" autoComplete="off" spellCheck="false"
        value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder.replace('…', '')}
        className="input pl-10 pr-11 text-ellipsis"
      />
      {value && (
        <button type="button" onClick={() => onChange('')} aria-label="Effacer la recherche" className="absolute right-0 top-0 grid h-full w-11 place-items-center rounded-lg text-muted hover:text-ink">
          <X size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
