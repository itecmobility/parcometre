export interface PassagePlace {
  id: string
  placeId: string
  jourId: string
  heure: string
  plaque: string
  vide: boolean
  createdAt: string
  updatedAt: string
}

export function creerPassageVide(placeId: string, jourId: string, heure: string): PassagePlace {
  const now = new Date().toISOString()
  return {
    id: crypto.randomUUID(),
    placeId,
    jourId,
    heure,
    plaque: '',
    vide: false,
    createdAt: now,
    updatedAt: now,
  }
}
