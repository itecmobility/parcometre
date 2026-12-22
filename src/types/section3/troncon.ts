export interface GroupePlaces {
  code: string
  quantite: number
}

export interface Troncon {
  id: string
  enqueteId: string
  nom: string
  groupes: GroupePlaces[]
  latitude: number | null
  longitude: number | null
  createdAt: string
  updatedAt: string
}

export function creerTronconVide(enqueteId: string): Troncon {
  const now = new Date().toISOString()
  return {
    id: crypto.randomUUID(),
    enqueteId,
    nom: '',
    groupes: [],
    latitude: null,
    longitude: null,
    createdAt: now,
    updatedAt: now,
  }
}

export function totalPlaces(troncon: Troncon): number {
  return troncon.groupes.reduce((somme, g) => somme + g.quantite, 0)
}

export function comparerTroncons(a: string, b: string): number {
  return a.localeCompare(b, 'fr', { numeric: true, sensitivity: 'base' })
}

export interface PlaceDepliee {
  numero: number
  code: string
}

/** Déplie les groupes d'un tronçon en places individuelles numérotées, dans l'ordre. */
export function deplierPlaces(troncon: Troncon): PlaceDepliee[] {
  const places: PlaceDepliee[] = []
  let numero = 1
  for (const groupe of troncon.groupes) {
    for (let i = 0; i < groupe.quantite; i++) {
      places.push({ numero, code: groupe.code })
      numero += 1
    }
  }
  return places
}
