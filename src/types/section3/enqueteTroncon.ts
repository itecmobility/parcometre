export interface EnqueteTroncon {
  id: string
  nom: string
  zone: string
  createdAt: string
  updatedAt: string
}

export function creerEnqueteTronconVide(): EnqueteTroncon {
  const now = new Date().toISOString()
  return { id: crypto.randomUUID(), nom: '', zone: '', createdAt: now, updatedAt: now }
}

export const PASSAGES_PAR_DEFAUT = ['06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00']

export function formatHeure(heure: string): string {
  const [h, m] = heure.split(':')
  const heureNum = Number(h)
  if (!m || m === '00') return `${heureNum}H`
  return `${heureNum}H${m}`
}
