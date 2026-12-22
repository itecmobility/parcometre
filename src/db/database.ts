import Dexie, { type Table } from 'dexie'
import type { AireLivraison, PhotoCapture } from '../types/aireLivraison'
import type { Releve } from '../types/releve'

export class ParcometreDB extends Dexie {
  releves!: Table<Releve, string>
  airesLivraison!: Table<AireLivraison, string>
  photos!: Table<PhotoCapture, string>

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
  }
}

export const db = new ParcometreDB()
