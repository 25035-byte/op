import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-start px-6 pt-20 lg:pt-32">
      <p className="text-5xl font-semibold tracking-tight text-primary-ink">404</p>
      <h1 className="mt-3 text-xl font-semibold">Cette page n’existe pas</h1>
      <p className="mt-2 text-muted">L’adresse est peut-être incomplète ou la page a été déplacée. Retrouvez votre planning ou revenez à l’accueil.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link to="/emploi-du-temps" className="btn btn-primary">Voir l’emploi du temps</Link>
        <Link to="/" className="btn btn-secondary">Tableau de bord</Link>
      </div>
    </div>
  )
}
