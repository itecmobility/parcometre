export type CategorieVehicule =
  | 'ventouse'
  | 'resident_matin'
  | 'resident_soir'
  | 'pendulaire'
  | 'visiteur_longue'
  | 'visiteur_courte'
  | 'non_classe'

export const CATEGORIES_LABELS: Record<CategorieVehicule, { nom: string; definition: string }> = {
  ventouse: { nom: '1. Ventouse', definition: 'Présent à tous les passages' },
  resident_matin: {
    nom: '2. Résident en mouvement du matin',
    definition: 'Présent au 1er passage, absent au dernier',
  },
  resident_soir: {
    nom: '3. Résident en mouvement du soir',
    definition: 'Absent au 1er passage, présent au dernier',
  },
  pendulaire: {
    nom: '4. Pendulaire du quartier',
    definition: "Absent au 1er et au dernier passage, présent à au moins 4 passages intermédiaires",
  },
  visiteur_longue: {
    nom: '5. Visiteur de longue durée',
    definition:
      "Absent au 1er et au dernier passage, présent à au moins 2 passages intermédiaires consécutifs (hors catégorie précédente)",
  },
  visiteur_courte: {
    nom: '6. Visiteur de courte durée',
    definition: 'Absent au 1er et au dernier passage, présent à un seul passage intermédiaire',
  },
  non_classe: { nom: '7. Non classé / contrôle', definition: 'Cas résiduels' },
}

export const ORDRE_CATEGORIES: CategorieVehicule[] = [
  'ventouse',
  'resident_matin',
  'resident_soir',
  'pendulaire',
  'visiteur_longue',
  'visiteur_courte',
  'non_classe',
]

const SEUIL_PENDULAIRE = 4
const SEUIL_VISITEUR_LONGUE = 2

/**
 * présences : tableau booléen ordonné selon les passages de la journée
 * (true = le véhicule occupait la place à ce passage).
 */
export function classifierVehicule(presences: boolean[]): CategorieVehicule {
  const n = presences.length
  if (n === 0) return 'non_classe'
  const premier = presences[0]
  const dernier = presences[n - 1]
  const milieu = presences.slice(1, n - 1)
  const nbMilieu = milieu.filter(Boolean).length

  if (presences.every(Boolean)) return 'ventouse'
  if (premier && dernier) return 'non_classe'
  if (premier && !dernier) return 'resident_matin'
  if (!premier && dernier) return 'resident_soir'

  // absent au 1er et au dernier passage
  if (nbMilieu >= SEUIL_PENDULAIRE) return 'pendulaire'
  if (nbMilieu >= SEUIL_VISITEUR_LONGUE && plusLongueSuite(milieu) >= SEUIL_VISITEUR_LONGUE) return 'visiteur_longue'
  if (nbMilieu === 1) return 'visiteur_courte'
  return 'non_classe'
}

function plusLongueSuite(valeurs: boolean[]): number {
  let max = 0
  let courant = 0
  for (const v of valeurs) {
    courant = v ? courant + 1 : 0
    if (courant > max) max = courant
  }
  return max
}

export interface LignePlaqueParPasssage {
  heure: string
  plaque: string
}

/**
 * Regroupe les relevés d'une place par plaque distincte et renvoie, pour
 * chaque plaque, son tableau de présence aligné sur l'ordre des passages.
 */
export function vehiculesDistinctsParPlace(
  passagesOrdonnes: string[],
  releves: LignePlaqueParPasssage[],
): boolean[][] {
  const plaqueParHeure = new Map(releves.filter((r) => r.plaque.trim()).map((r) => [r.heure, r.plaque.trim().toUpperCase()]))
  const plaques = new Set(plaqueParHeure.values())
  const resultats: boolean[][] = []
  for (const plaque of plaques) {
    resultats.push(passagesOrdonnes.map((heure) => plaqueParHeure.get(heure) === plaque))
  }
  return resultats
}
