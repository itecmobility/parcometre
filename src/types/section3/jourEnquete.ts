import { PASSAGES_PAR_DEFAUT } from './enqueteTroncon'

export interface JourEnquete {
  id: string
  enqueteId: string
  nom: string
  passages: string[]
  createdAt: string
  updatedAt: string
}

export function creerJourEnqueteVide(enqueteId: string): JourEnquete {
  const now = new Date().toISOString()
  return {
    id: crypto.randomUUID(),
    enqueteId,
    nom: '',
    passages: [...PASSAGES_PAR_DEFAUT],
    createdAt: now,
    updatedAt: now,
  }
}
