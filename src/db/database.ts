import Dexie, { type Table } from 'dexie'
import type { AireLivraison, PhotoCapture } from '../types/aireLivraison'
import type { Releve } from '../types/releve'
import type { EnqueteTroncon } from '../types/section3/enqueteTroncon'
import type { Troncon } from '../types/section3/troncon'

export class ParcometreDB extends Dexie {
  releves!: Table<Releve, string>
  airesLivraison!: Table<AireLivraison, string>
  photos!: Table<PhotoCapture, string>
  enquetesTroncon!: Table<EnqueteTroncon, string>
  troncons!: Table<Troncon, string>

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
    this.version(4).stores({
      releves: 'id, createdAt, nom',
      airesLivraison: 'id, releveId, createdAt, tronconNumero',
      photos: 'id',
      enquetesTroncon: 'id, createdAt, nom',
      joursEnquete: null,
      placesStationnement: null,
      passagesPlace: null,
      troncons: 'id, enqueteId, createdAt, nom',
    })
  }
}

export const db = new ParcometreDB()
