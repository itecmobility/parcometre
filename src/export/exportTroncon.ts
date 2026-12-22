import ExcelJS from 'exceljs'
import { db } from '../db/database'
import type { EnqueteTroncon } from '../types/section3/enqueteTroncon'
import { formatHeure } from '../types/section3/enqueteTroncon'
import type { JourEnquete } from '../types/section3/jourEnquete'
import { comparerTroncons } from '../types/section3/place'
import {
  CATEGORIES_LABELS,
  ORDRE_CATEGORIES,
  classifierVehicule,
  vehiculesDistinctsParPlace,
  type CategorieVehicule,
} from '../types/section3/classification'
import { slugify } from './slugify'

function nomFeuilleValide(nom: string, dejaUtilises: Set<string>): string {
  let base = nom.replace(/[:\\/?*[\]]/g, ' ').trim().slice(0, 31) || 'Jour'
  let candidat = base
  let i = 2
  while (dejaUtilises.has(candidat.toLowerCase())) {
    candidat = `${base.slice(0, 28)} ${i}`
    i += 1
  }
  dejaUtilises.add(candidat.toLowerCase())
  return candidat
}

export async function exportEnqueteTronconExcel(enquete: EnqueteTroncon): Promise<void> {
  const jours = await db.joursEnquete.where('enqueteId').equals(enquete.id).sortBy('createdAt')
  const places = await db.placesStationnement.where('enqueteId').equals(enquete.id).toArray()
  const placesTriees = [...places].sort(
    (a, b) => comparerTroncons(a.tronconNumero, b.tronconNumero) || a.numeroPlace - b.numeroPlace,
  )

  const workbook = new ExcelJS.Workbook()
  workbook.creator = 'Parcomètre - ITEC ETUDES'

  const indicateurs: Record<CategorieVehicule, { nb: number }> = Object.fromEntries(
    ORDRE_CATEGORIES.map((c) => [c, { nb: 0 }]),
  ) as Record<CategorieVehicule, { nb: number }>
  const totauxParJour: { jour: JourEnquete; comptes: Record<CategorieVehicule, number>; total: number }[] = []

  const nomsUtilises = new Set<string>()

  for (const jour of jours) {
    const nomFeuille = nomFeuilleValide(jour.nom, nomsUtilises)
    const sheet = workbook.addWorksheet(nomFeuille)
    sheet.columns = [
      { header: 'Tronçon', key: 'troncon', width: 10 },
      { header: 'N° Place', key: 'numero', width: 10 },
      { header: 'Offre', key: 'offre', width: 10 },
      { header: 'Observation', key: 'observation', width: 20 },
      ...jour.passages.map((heure) => ({ header: formatHeure(heure), key: heure, width: 12 })),
    ]
    sheet.getRow(1).font = { bold: true }
    sheet.views = [{ state: 'frozen', ySplit: 1 }]

    const passages = await db.passagesPlace.where('jourId').equals(jour.id).toArray()
    const passageParPlaceHeure = new Map(passages.map((p) => [`${p.placeId}__${p.heure}`, p]))

    const comptesJour: Record<CategorieVehicule, number> = Object.fromEntries(
      ORDRE_CATEGORIES.map((c) => [c, 0]),
    ) as Record<CategorieVehicule, number>
    let totalVehiculesJour = 0

    for (const place of placesTriees) {
      const ligne: Record<string, string | number> = {
        troncon: place.tronconNumero,
        numero: place.numeroPlace,
        offre: place.codeOffre,
        observation: place.observation,
      }
      const releves: { heure: string; plaque: string }[] = []
      for (const heure of jour.passages) {
        const passage = passageParPlaceHeure.get(`${place.id}__${heure}`)
        const valeur = passage ? (passage.vide ? '' : passage.plaque) : ''
        ligne[heure] = valeur
        releves.push({ heure, plaque: valeur })
      }
      sheet.addRow(ligne)

      const vehicules = vehiculesDistinctsParPlace(jour.passages, releves)
      for (const presences of vehicules) {
        const categorie = classifierVehicule(presences)
        comptesJour[categorie] += 1
        indicateurs[categorie].nb += 1
        totalVehiculesJour += 1
      }
    }

    totauxParJour.push({ jour, comptes: comptesJour, total: totalVehiculesJour })
  }

  // Feuille Indicateurs
  const feuilleIndicateurs = workbook.addWorksheet('Indicateurs')
  const titre = `${enquete.nom}${enquete.zone ? ' — ' + enquete.zone : ''}`
  feuilleIndicateurs.getCell('A1').value = titre
  feuilleIndicateurs.getCell('A1').font = { bold: true, size: 14 }

  const entete = ['Catégorie', 'Définition', ...totauxParJour.flatMap(({ jour }) => [`${jour.nom} (véh.)`, `${jour.nom} (%)`])]
  feuilleIndicateurs.addRow([])
  const ligneEntete = feuilleIndicateurs.addRow(entete)
  ligneEntete.font = { bold: true }

  for (const categorie of ORDRE_CATEGORIES) {
    const { nom, definition } = CATEGORIES_LABELS[categorie]
    const ligne: (string | number)[] = [nom, definition]
    for (const { comptes, total } of totauxParJour) {
      const nb = comptes[categorie]
      ligne.push(nb, total > 0 ? nb / total : 0)
    }
    feuilleIndicateurs.addRow(ligne)
  }

  const ligneTotal: (string | number)[] = ['Total véhicules distincts', '']
  for (const { total } of totauxParJour) ligneTotal.push(total, total > 0 ? 1 : 0)
  const totalRow = feuilleIndicateurs.addRow(ligneTotal)
  totalRow.font = { bold: true }

  feuilleIndicateurs.getColumn(1).width = 30
  feuilleIndicateurs.getColumn(2).width = 55
  for (let i = 3; i <= entete.length; i++) {
    feuilleIndicateurs.getColumn(i).width = 14
    if (i % 2 === 0) feuilleIndicateurs.getColumn(i).numFmt = '0.0%'
  }

  feuilleIndicateurs.views = [{ state: 'frozen', ySplit: 3 }]

  const buffer = await workbook.xlsx.writeBuffer()
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
  const a = document.createElement('a')
  const url = URL.createObjectURL(blob)
  a.href = url
  a.download = `${slugify(enquete.nom)}-${new Date().toISOString().slice(0, 10)}.xlsx`
  a.click()
  URL.revokeObjectURL(url)
}
