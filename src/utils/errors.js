const RULES = [
  [/failed to fetch|networkerror|load failed|network request/i, 'Connexion impossible. Vérifiez votre accès à Internet puis réessayez.'],
  [/row-level security|permission denied|not authorized/i, 'Vous n’avez pas les droits nécessaires pour cette action.'],
  [/duplicate key|already exists/i, 'Un élément avec ce code ou cette adresse email existe déjà.'],
  [/foreign key/i, 'Cet élément est encore utilisé ailleurs et ne peut pas être supprimé.'],
  [/jwt|session.*expired|refresh token/i, 'Votre session a expiré. Reconnectez-vous pour continuer.'],
  [/quota/i, 'L’espace de stockage du navigateur est plein. Libérez de la place puis réessayez.'],
  [/could not find|schema cache|violates|invalid input|column/i, 'Les données n’ont pas pu être enregistrées dans ce format. Contactez l’administrateur.'],
]

/** Traduit les messages techniques en français compréhensible. */
export function toFrenchError(error) {
  const message = String(error?.message ?? error ?? '')
  return RULES.find(([pattern]) => pattern.test(message))?.[1] ?? (message || 'Une erreur inattendue est survenue.')
}
