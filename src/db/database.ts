import Dexie, { type Table } from 'dexie'
import type { AireLivraison, PhotoCapture } from '../types/aireLivraison'

export class ParcometreDB extends Dexie {
  airesLivraison!: Table<AireLivraison, string>
  photos!: Table<PhotoCapture, string>

  constructor() {
    super('parcometre')
    this.version(1).stores({
      airesLivraison: 'id, createdAt, tronconNumero',
      photos: 'id',
    })
  }
}

export const db = new ParcometreDB()
