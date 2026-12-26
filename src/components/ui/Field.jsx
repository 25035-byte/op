import { cloneElement, forwardRef, isValidElement, useId } from 'react'
import { CircleAlert } from 'lucide-react'

/** Relie automatiquement le libellé, l’aide et le message d’erreur au champ. */
export default function Field({ label, error, hint, required = false, children, className = '' }) {
  const id = useId()
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined
  const control = isValidElement(children)
    ? cloneElement(children, { id, 'aria-invalid': error ? true : undefined, 'aria-describedby': describedBy, 'aria-required': required || undefined })
    : children
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className="mb-1.5 block font-medium">
        {label}{required && <span className="text-danger-ink" aria-hidden="true"> *</span>}
      </label>
      {control}
      {error
        ? <p id={`${id}-error`} className="mt-1.5 flex items-start gap-1.5 text-danger-ink"><CircleAlert size={16} className="mt-0.5 shrink-0" aria-hidden="true" />{error.message}</p>
        : hint && <p id={`${id}-hint`} className="mt-1.5 text-muted">{hint}</p>}
    </div>
  )
}

export const Select = forwardRef(function Select({ options, placeholder, ...props }, ref) {
  return (
    <select className="input" ref={ref} {...props}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  )
})
