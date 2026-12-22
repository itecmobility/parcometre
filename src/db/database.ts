import Dexie, { type Table } from 'dexie'
import type { AireLivraison, PhotoCapture } from '../types/aireLivraison'
import type { Releve } from '../types/releve'
import type { EnqueteTroncon } from '../types/section3/enqueteTroncon'
import type { JourEnquete } from '../types/section3/jourEnquete'
import type { PlaceStationnement } from '../types/section3/place'
import type { PassagePlace } from '../types/section3/passagePlace'

export class ParcometreDB extends Dexie {
  releves!: Table<Releve, string>
  airesLivraison!: Table<AireLivraison, string>
  photos!: Table<PhotoCapture, string>
  enquetesTroncon!: Table<EnqueteTroncon, string>
  joursEnquete!: Table<JourEnquete, string>
  placesStationnement!: Table<PlaceStationnement, string>
  passagesPlace!: Table<PassagePlace, string>

  constructor() {
    super('parcometre')
    this.version(1).stores({
      airesLivraison: 'id, createdAt, tronconNumero',
      photos: 'id',
    })
    this.version(2).stores({
      releves: 'id, createdAt, nom',
      airesLivraison: 'id, releveId, createdAt, tronconNumero',
      photos: 'id',
    })
    this.version(3).stores({
      releves: 'id, createdAt, nom',
      airesLivraison: 'id, releveId, createdAt, tronconNumero',
      photos: 'id',
      enquetesTroncon: 'id, createdAt, nom',
      joursEnquete: 'id, enqueteId, createdAt',
      placesStationnement: 'id, enqueteId, tronconNumero, numeroPlace',
      passagesPlace: 'id, placeId, jourId, [placeId+jourId+heure]',
    })
  }
}

export const db = new ParcometreDB()
