export default function Segmented({ label, value, onChange, options, className = '' }) {
  return (
    <div role="group" aria-label={label} className={`flex rounded-lg border border-line bg-subtle p-0.5 ${className}`}>
      {options.map(({ value: v, label: text, icon: Icon, count }) => (
        <button
          key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)}
          className={`flex h-11 min-w-11 flex-auto items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3 font-medium transition-colors lg:h-8 ${value === v ? 'bg-surface text-primary-ink shadow-sm ring-1 ring-line' : 'text-muted hover:text-ink'}`}
        >
          {Icon && <Icon size={16} aria-hidden="true" className="max-[380px]:hidden" />}{text}
          {count !== undefined && <span className="text-xs tabular-nums opacity-80">{count}</span>}
        </button>
      ))}
    </div>
  )
}
