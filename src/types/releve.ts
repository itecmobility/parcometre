export interface Releve {
  id: string
  nom: string
  zone: string
  createdAt: string
  updatedAt: string
}

export function creerReleveVide(): Releve {
  const now = new Date().toISOString()
  return {
    id: crypto.randomUUID(),
    nom: '',
    zone: '',
    createdAt: now,
    updatedAt: now,
  }
}
