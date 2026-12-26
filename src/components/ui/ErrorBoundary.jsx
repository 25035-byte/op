import { Component } from 'react'
import { ErrorState } from './States'

export default class ErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() { return { failed: true } }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <ErrorState
        title="Cette page n’a pas pu s’afficher"
        message="Un problème inattendu est survenu. Vos données enregistrées ne sont pas affectées."
        retryLabel="Recharger la page" onRetry={() => window.location.reload()}
      />
    )
  }
}
