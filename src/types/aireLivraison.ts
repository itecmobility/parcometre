export type TypeAire =
  | 'permanente'
  | 'horaires'
  | 'mixte'
  | 'partagee'
  | 'velo_cargo'

export const TYPE_AIRE_LABELS: Record<TypeAire, string> = {
  permanente: 'Permanente',
  horaires: 'À horaires',
  mixte: 'Mixte (livraison puis stationnement)',
  partagee: 'Partagée',
  velo_cargo: 'Vélo-cargo',
}

export type Implantation = 'chaussee' | 'encoche' | 'trottoir' | 'contre_allee'

export const IMPLANTATION_LABELS: Record<Implantation, string> = {
  chaussee: 'Sur chaussée',
  encoche: 'En encoche',
  trottoir: 'Sur trottoir',
  contre_allee: 'En contre-allée',
}

export type EtatMarquage = 'bon' | 'degrade' | 'absent'

export const ETAT_MARQUAGE_LABELS: Record<EtatMarquage, string> = {
  bon: 'Bon',
  degrade: 'Dégradé',
  absent: 'Absent',
}

export type CoteVoie = 'pair' | 'impair'

export const COTE_VOIE_LABELS: Record<CoteVoie, string> = {
  pair: 'Côté pair',
  impair: 'Côté impair',
}

export type ObservationPonctuelle =
  | 'libre'
  | 'occupee_livraison'
  | 'occupee_illicite'

export const OBSERVATION_LABELS: Record<ObservationPonctuelle, string> = {
  libre: 'Libre',
  occupee_livraison: 'Occupée par un véhicule de livraison',
  occupee_illicite: 'Occupée de façon illicite',
}

export interface PhotoCapture {
  id: string
  blob: Blob
  takenAt: string
}

export interface AireLivraison {
  id: string
  releveId: string
  createdAt: string
  updatedAt: string

  // Localisation
  latitude: number | null
  longitude: number | null
  tronconNumero: string
  coteVoie: CoteVoie | ''
  adresseProche: string

  // Type d'aire
  typeAire: TypeAire | ''

  // Dimensions
  longueurM: number | null
  largeurM: number | null
  capaciteVehiculesUtilitaires: number | null

  // Implantation
  implantation: Implantation | ''

  // Réglementation
  joursActifs: string[]
  heureDebut: string
  heureFin: string
  dureeMaxMinutes: number | null
  tonnageGabarit: string
  disqueLivraisonObligatoire: boolean

  // Signalisation
  panneauPresent: boolean
  panneauLisible: boolean
  etatMarquage: EtatMarquage | ''
  coherencePanneauMarquage: boolean

  // Accessibilité
  bordureAbaissee: boolean
  distanceCommercesM: number | null
  obstacles: string
  pentePresente: boolean

  // Environnement
  nombreCommercesRayon: number | null
  rayonM: number
  presenceRestauration: boolean

  // Observation ponctuelle
  observation: ObservationPonctuelle | ''

  // Notes libres + photos
  notes: string
  photoIds: string[]
}

export function creerAireLivraisonVide(releveId: string): AireLivraison {
  const now = new Date().toISOString()
  return {
    id: crypto.randomUUID(),
    releveId,
    createdAt: now,
    updatedAt: now,
    latitude: null,
    longitude: null,
    tronconNumero: '',
    coteVoie: '',
    adresseProche: '',
    typeAire: '',
    longueurM: null,
    largeurM: null,
    capaciteVehiculesUtilitaires: null,
    implantation: '',
    joursActifs: [],
    heureDebut: '',
    heureFin: '',
    dureeMaxMinutes: null,
    tonnageGabarit: '',
    disqueLivraisonObligatoire: false,
    panneauPresent: false,
    panneauLisible: false,
    etatMarquage: '',
    coherencePanneauMarquage: true,
    bordureAbaissee: false,
    distanceCommercesM: null,
    obstacles: '',
    pentePresente: false,
    nombreCommercesRayon: null,
    rayonM: 50,
    presenceRestauration: false,
    observation: '',
    notes: '',
    photoIds: [],
  }
}
