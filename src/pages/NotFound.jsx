import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Compass } from 'lucide-react'
import Button from '../components/ui/Button'

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center p-6 text-center">
      <div className="mb-4 grid h-12 w-12 place-items-center rounded-xl bg-primary-light text-primary"><Compass size={22} /></div>
      <h1 className="text-[20px] font-extrabold text-navy">Page introuvable</h1>
      <p className="mt-1 text-[11px] text-muted">La page demandée n’existe pas ou a été déplacée.</p>
      <Link to="/" className="mt-5"><Button><ArrowLeft size={14} /> Retour au tableau de bord</Button></Link>
    </div>
  )
}
