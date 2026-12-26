import React from 'react'

const VARIANTS = {
  primary: 'btn-primary',
  export: 'btn-export',
  light: 'btn-light',
  danger: 'btn-danger',
  outline: 'btn-outline',
}

export default function Button({ variant = 'primary', className = '', children, ...props }) {
  return (
    <button className={`${VARIANTS[variant] ?? VARIANTS.primary} ${className}`} {...props}>
      {children}
    </button>
  )
}
