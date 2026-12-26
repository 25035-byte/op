import { RefreshCw, TriangleAlert } from 'lucide-react'
import Button from './Button'

export function EmptyState({ icon: Icon, title, description, action, className = '' }) {
  return (
    <div className={`flex flex-col items-center justify-center px-6 py-12 text-center ${className}`}>
      {Icon && <Icon size={28} strokeWidth={1.5} className="mb-3 text-line-strong" aria-hidden="true" />}
      <p className="font-semibold">{title}</p>
      {description && <p className="mt-1 max-w-sm text-muted">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function ErrorState({ title = 'Impossible de charger les données', message, onRetry, retryLabel = 'Réessayer' }) {
  return (
    <div role="alert" className="mx-auto flex max-w-md flex-col items-center px-6 py-20 text-center">
      <TriangleAlert size={28} strokeWidth={1.5} className="mb-3 text-danger" aria-hidden="true" />
      <h1 className="text-lg font-semibold">{title}</h1>
      <p className="mt-1 text-muted">{message}</p>
      <Button className="mt-5" onClick={onRetry}><RefreshCw size={16} aria-hidden="true" /> {retryLabel}</Button>
    </div>
  )
}

const Bone = ({ className }) => <div className={`animate-pulse rounded-lg bg-line/70 ${className}`} />

export function PageSkeleton() {
  return (
    <div role="status" aria-label="Chargement en cours" className="space-y-5 p-4 lg:p-8">
      <Bone className="h-7 w-52" />
      <Bone className="h-11 w-full lg:h-9 lg:w-80" />
      <div className="space-y-3">
        {[0, 1, 2, 3, 4].map((i) => <Bone key={i} className="h-24 w-full lg:h-14" />)}
      </div>
    </div>
  )
}
