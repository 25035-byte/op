import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ChevronRight, Eye, EyeOff, Moon, Sun } from 'lucide-react'
import { loginSchema } from '../utils/validators'
import { DEMO_ACCOUNTS, DEMO_PASSWORD, showDemoAccounts } from '../services/authService'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import Button, { IconButton } from '../components/ui/Button'
import Field from '../components/ui/Field'
import Logo from '../components/layout/Logo'

export default function Login() {
  const { login } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const [error, setError] = useState('')
  const [visible, setVisible] = useState(false)
  const [pendingDemo, setPendingDemo] = useState('')
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } })
  const busy = isSubmitting || Boolean(pendingDemo)

  const connect = async ({ email, password }) => {
    setError('')
    try {
      await login(email, password)
    } catch (err) {
      setError(err.message)
    }
  }
  const connectDemo = async (email) => {
    setPendingDemo(email)
    await connect({ email, password: DEMO_PASSWORD })
    setPendingDemo('')
  }

  return (
    <div className="flex min-h-dvh flex-col px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(.75rem,env(safe-area-inset-top))]">
      <div className="flex justify-end"><IconButton label={theme === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre'} icon={theme === 'dark' ? Sun : Moon} tipSide="end" onClick={toggleTheme} /></div>
      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-6">
        <Logo className="h-12 w-12" />
        <h1 className="mt-5 text-2xl font-semibold tracking-tight">SupNum Chrono</h1>
        <p className="mt-1 text-muted">Connectez-vous pour consulter vos emplois du temps, examens et événements.</p>

        <form noValidate onSubmit={handleSubmit(connect)} className="mt-7 space-y-4">
          <Field label="Adresse email" error={errors.email}>
            <input className="input lg:!h-11" type="email" inputMode="email" autoComplete="username" autoCapitalize="none" spellCheck="false" placeholder="prenom.nom@supnum.mr" {...register('email')} />
          </Field>
          <div className="relative">
            <Field label="Mot de passe" error={errors.password}>
              <input className="input pr-12 lg:!h-11" type={visible ? 'text' : 'password'} autoComplete="current-password" {...register('password')} />
            </Field>
            <button type="button" onClick={() => setVisible((v) => !v)} aria-pressed={visible} aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'} className="absolute right-0 top-[1.625rem] grid h-11 w-11 place-items-center rounded-lg text-muted hover:text-ink">
              {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
            </button>
          </div>
          <div role="alert">{error && <p className="rounded-lg bg-danger-soft px-3 py-2.5 font-medium text-danger-ink">{error}</p>}</div>
          <Button type="submit" className="w-full lg:!h-11" loading={isSubmitting} disabled={busy}>Se connecter</Button>
        </form>

        {showDemoAccounts && (
          <section aria-labelledby="demo" className="mt-8 border-t border-line pt-5">
            <h2 id="demo" className="font-semibold">Découvrir en mode démonstration</h2>
            <p className="mt-1 text-muted">Les données restent dans ce navigateur, sans lien avec une base de production.</p>
            <ul className="panel mt-3 divide-y divide-line">
              {DEMO_ACCOUNTS.map((a) => (
                <li key={a.email}>
                  <button type="button" disabled={busy} onClick={() => connectDemo(a.email)} className="flex min-h-14 w-full items-center gap-3 px-4 py-2 text-left hover:bg-subtle disabled:opacity-50">
                    <span className="min-w-0 flex-1"><span className="block font-medium">{a.label}</span><span className="block break-all text-[13px] text-muted">{a.email}</span></span>
                    <ChevronRight size={17} className="shrink-0 text-muted" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </div>
  )
}
