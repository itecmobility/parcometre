import ExcelJS from 'exceljs'
import { db } from '../db/database'
import {
  COTE_VOIE_LABELS,
  ETAT_MARQUAGE_LABELS,
  IMPLANTATION_LABELS,
  OBSERVATION_LABELS,
  TYPE_AIRE_LABELS,
  type AireLivraison,
} from '../types/aireLivraison'
import type { Releve } from '../types/releve'
import { slugify } from './slugify'

async function blobToBase64(blob: Blob): Promise<string> {
  const buffer = await blob.arrayBuffer()
  let binary = ''
  const bytes = new Uint8Array(buffer)
  for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i])
  return btoa(binary)
}

export async function exportAiresLivraisonExcel(aires: AireLivraison[], releve: Releve): Promise<void> {
  const workbook = new ExcelJS.Workbook()
  workbook.creator = 'Parcomètre - ITEC ETUDES'
  const sheet = workbook.addWorksheet('Aires de livraison')

  sheet.columns = [
    { header: 'N° tronçon', key: 'tronconNumero', width: 12 },
    { header: 'Côté voie', key: 'coteVoie', width: 12 },
    { header: 'Adresse proche', key: 'adresseProche', width: 24 },
    { header: 'Latitude', key: 'latitude', width: 12 },
    { header: 'Longitude', key: 'longitude', width: 12 },
    { header: "Type d'aire", key: 'typeAire', width: 20 },
    { header: 'Longueur (m)', key: 'longueurM', width: 12 },
    { header: 'Largeur (m)', key: 'largeurM', width: 12 },
    { header: 'Capacité VUL', key: 'capaciteVehiculesUtilitaires', width: 12 },
    { header: 'Implantation', key: 'implantation', width: 16 },
    { header: 'Jours actifs', key: 'joursActifs', width: 18 },
    { header: 'Heure début', key: 'heureDebut', width: 12 },
    { header: 'Heure fin', key: 'heureFin', width: 12 },
    { header: 'Durée max (min)', key: 'dureeMaxMinutes', width: 14 },
    { header: 'Tonnage / gabarit', key: 'tonnageGabarit', width: 16 },
    { header: 'Disque livraison', key: 'disqueLivraisonObligatoire', width: 14 },
    { header: 'Panneau présent', key: 'panneauPresent', width: 14 },
    { header: 'Panneau lisible', key: 'panneauLisible', width: 14 },
    { header: 'État marquage', key: 'etatMarquage', width: 14 },
    { header: 'Cohérence panneau/marquage', key: 'coherencePanneauMarquage', width: 16 },
    { header: 'Bordure abaissée', key: 'bordureAbaissee', width: 14 },
    { header: 'Distance commerces (m)', key: 'distanceCommercesM', width: 16 },
    { header: 'Obstacles', key: 'obstacles', width: 20 },
    { header: 'Pente', key: 'pentePresente', width: 10 },
    { header: 'Nb commerces rayon', key: 'nombreCommercesRayon', width: 16 },
    { header: 'Rayon (m)', key: 'rayonM', width: 10 },
    { header: 'Restauration à proximité', key: 'presenceRestauration', width: 16 },
    { header: 'Observation', key: 'observation', width: 24 },
    { header: 'Notes', key: 'notes', width: 30 },
    { header: 'Date relevé', key: 'createdAt', width: 18 },
    { header: 'Photos', key: 'photos', width: 24 },
  ]
  sheet.getRow(1).font = { bold: true }

  sheet.spliceRows(1, 0, [], [])
  sheet.getCell('A1').value = `${releve.nom}${releve.zone ? ' — ' + releve.zone : ''}`
  sheet.getCell('A1').font = { bold: true, size: 13 }

  const bool = (v: boolean) => (v ? 'Oui' : 'Non')

  for (const aire of aires) {
    const row = sheet.addRow({
      tronconNumero: aire.tronconNumero,
      coteVoie: aire.coteVoie ? COTE_VOIE_LABELS[aire.coteVoie] : '',
      adresseProche: aire.adresseProche,
      latitude: aire.latitude,
      longitude: aire.longitude,
      typeAire: aire.typeAire ? TYPE_AIRE_LABELS[aire.typeAire] : '',
      longueurM: aire.longueurM,
      largeurM: aire.largeurM,
      capaciteVehiculesUtilitaires: aire.capaciteVehiculesUtilitaires,
      implantation: aire.implantation ? IMPLANTATION_LABELS[aire.implantation] : '',
      joursActifs: aire.joursActifs.join(', '),
      heureDebut: aire.heureDebut,
      heureFin: aire.heureFin,
      dureeMaxMinutes: aire.dureeMaxMinutes,
      tonnageGabarit: aire.tonnageGabarit,
      disqueLivraisonObligatoire: bool(aire.disqueLivraisonObligatoire),
      panneauPresent: bool(aire.panneauPresent),
      panneauLisible: bool(aire.panneauLisible),
      etatMarquage: aire.etatMarquage ? ETAT_MARQUAGE_LABELS[aire.etatMarquage] : '',
      coherencePanneauMarquage: bool(aire.coherencePanneauMarquage),
      bordureAbaissee: bool(aire.bordureAbaissee),
      distanceCommercesM: aire.distanceCommercesM,
      obstacles: aire.obstacles,
      pentePresente: bool(aire.pentePresente),
      nombreCommercesRayon: aire.nombreCommercesRayon,
      rayonM: aire.rayonM,
      presenceRestauration: bool(aire.presenceRestauration),
      observation: aire.observation ? OBSERVATION_LABELS[aire.observation] : '',
      notes: aire.notes,
      createdAt: new Date(aire.createdAt).toLocaleString('fr-FR'),
      photos: `${aire.photoIds.length} photo(s)`,
    })
    row.alignment = { vertical: 'top', wrapText: true }
  }

  // Onglet photos : chaque fiche avec ses images insérées
  const photoSheet = workbook.addWorksheet('Photos')
  let currentRow = 1
  for (const aire of aires) {
    if (aire.photoIds.length === 0) continue
    photoSheet.getCell(currentRow, 1).value = `Tronçon ${aire.tronconNumero || '—'} — ${aire.adresseProche}`
    photoSheet.getCell(currentRow, 1).font = { bold: true }
    currentRow += 1
    let col = 1
    for (const photoId of aire.photoIds) {
      const photo = await db.photos.get(photoId)
      if (!photo) continue
      const base64 = await blobToBase64(photo.blob)
      const ext = photo.blob.type.includes('png') ? 'png' : 'jpeg'
      const imageId = workbook.addImage({ base64: `data:${photo.blob.type};base64,${base64}`, extension: ext })
      photoSheet.addImage(imageId, {
        tl: { col: col - 1, row: currentRow - 1 },
        ext: { width: 180, height: 135 },
      })
      col += 3
      if (col > 9) {
        col = 1
        currentRow += 8
      }
    }
    currentRow += 9
  }
  photoSheet.getColumn(1).width = 24

  const buffer = await workbook.xlsx.writeBuffer()
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
  downloadBlob(blob, `${slugify(releve.nom)}-${new Date().toISOString().slice(0, 10)}.xlsx`)
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
