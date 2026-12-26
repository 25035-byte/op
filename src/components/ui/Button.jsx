import { forwardRef } from 'react'
import { LoaderCircle } from 'lucide-react'

const VARIANTS = { primary: 'btn-primary', secondary: 'btn-secondary', ghost: 'btn-ghost', danger: 'btn-danger' }

const Button = forwardRef(function Button({ variant = 'primary', loading = false, disabled, className = '', type = 'button', children, ...props }, ref) {
  return (
    <button ref={ref} type={type} disabled={disabled || loading} aria-busy={loading || undefined} className={`btn ${VARIANTS[variant] ?? VARIANTS.primary} ${className}`} {...props}>
      {loading && <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />}
      {children}
    </button>
  )
})
export default Button

/** Bouton-icône : le libellé sert à la fois de nom accessible et d’infobulle. */
export const IconButton = forwardRef(function IconButton({ label, icon: Icon, variant = 'ghost', tipSide, className = '', size = 18, ...props }, ref) {
  return (
    <button ref={ref} type="button" aria-label={label} data-tip={label} data-tip-side={tipSide} className={`btn btn-icon ${VARIANTS[variant]} ${className}`} {...props}>
      <Icon size={size} aria-hidden="true" />
    </button>
  )
})
