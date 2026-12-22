export interface PlaceStationnement {
  id: string
  enqueteId: string
  tronconNumero: string
  numeroPlace: number
  codeOffre: string
  observation: string
  createdAt: string
  updatedAt: string
}

export function creerPlaceVide(
  enqueteId: string,
  tronconNumero: string,
  numeroPlace: number,
  codeOffre: string,
): PlaceStationnement {
  const now = new Date().toISOString()
  return {
    id: crypto.randomUUID(),
    enqueteId,
    tronconNumero,
    numeroPlace,
    codeOffre,
    observation: '',
    createdAt: now,
    updatedAt: now,
  }
}

export function comparerTroncons(a: string, b: string): number {
  return a.localeCompare(b, 'fr', { numeric: true, sensitivity: 'base' })
}
