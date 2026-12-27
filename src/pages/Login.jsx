import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Lock, Mail, ShieldCheck, Eye, EyeOff } from 'lucide-react'
import { ThemeToggle } from '../components/layout/Sidebar'
import { loginSchema } from '../utils/validators'
import { DEMO_ACCOUNTS } from '../services/authService'
import { useAuth } from '../context/AuthContext'
import Button from '../components/ui/Button'
import Field from '../components/ui/Field'

export default function Login() {
  const { login, isSupabaseConfigured } = useAuth()
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema), defaultValues: { email: 'scolarite@supnum.mr', password: 'supnum2026' } })

  const onSubmit = async (values) => {
    setError('')
    try {
      await login(values.email, values.password)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas p-4">
      <div className="w-full max-w-md rounded-2xl border border-line bg-white p-7 shadow-card">
        <div className="mb-6 flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-sm font-extrabold text-white">SN</div>
          <div className="min-w-0 flex-1">
            <h1 className="text-[17px] font-extrabold text-navy">SupNum Chrono</h1>
            <p className="text-[11px] text-muted">Gestion Académique · Institut Supérieur du Numérique</p>
          </div>
          <ThemeToggle />
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
          <Field label="Adresse email" error={errors.email}>
            <div className="relative">
              <Mail size={16} className="pointer-events-none absolute left-3 top-3.5 text-muted" />
              <input className="input pl-10" type="email" placeholder="prenom.nom@supnum.mr" {...register('email')} />
            </div>
          </Field>
          <Field label="Mot de passe" error={errors.password}>
            <div className="relative">
              <Lock size={16} className="pointer-events-none absolute left-3 top-3.5 text-muted" />
              <input className="input pl-10 pr-12" type={showPassword ? 'text' : 'password'} placeholder="••••••••" {...register('password')} />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                className="absolute right-1 top-0.5 inline-flex h-10 w-10 items-center justify-center rounded-control text-muted hover:text-primary"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </Field>

          {error && <p className="rounded-lg bg-busy-bg px-3 py-2 text-[11px] font-semibold text-busy-accent">{error}</p>}

          <Button type="submit" className="w-full py-2.5" disabled={isSubmitting}>
            {isSubmitting ? 'Connexion...' : 'Se connecter'}
          </Button>
        </form>

        {!isSupabaseConfigured && import.meta.env.DEV && (
          <div className="mt-6 border-t border-line pt-5">
            <div className="mb-2 flex items-center gap-1.5 text-[10px] font-bold text-[#59657a]">
              <ShieldCheck size={13} className="text-primary" /> Comptes de démonstration (mot de passe : supnum2026)
            </div>
            <div className="grid gap-1.5">
              {DEMO_ACCOUNTS.map((a) => (
                <button
                  key={a.email}
                  type="button"
                  onClick={() => { setValue('email', a.email); setValue('password', 'supnum2026'); setError('') }}
                  className="flex items-center justify-between rounded-lg border border-line px-3 py-2 text-left text-[10px] hover:border-primary/40 hover:bg-primary-light/40"
                >
                  <span className="font-bold text-navy">{a.label}</span>
                  <span className="text-muted">{a.email}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
