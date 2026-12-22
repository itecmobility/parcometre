import ExcelJS from 'exceljs'
import type { EnqueteTroncon } from '../types/section3/enqueteTroncon'
import { formatHeure } from '../types/section3/enqueteTroncon'
import { comparerTroncons, deplierPlaces, type Troncon } from '../types/section3/troncon'
import { natureCode } from '../types/section3/codesOffre'
import { slugify } from './slugify'

function nomFeuilleValide(nom: string, dejaUtilises: Set<string>): string {
  const base = nom.replace(/[:\\/?*[\]]/g, ' ').trim().slice(0, 31) || 'Jour'
  let candidat = base
  let i = 2
  while (dejaUtilises.has(candidat.toLowerCase())) {
    candidat = `${base.slice(0, 28)} ${i}`
    i += 1
  }
  dejaUtilises.add(candidat.toLowerCase())
  return candidat
}

export async function exportEnqueteTronconExcel(
  enquete: EnqueteTroncon,
  troncons: Troncon[],
  jours: string[],
  passages: string[],
): Promise<void> {
  const tronconsTries = [...troncons].sort((a, b) => comparerTroncons(a.nom, b.nom))

  const workbook = new ExcelJS.Workbook()
  workbook.creator = 'Parcomètre - ITEC ETUDES'
  const nomsUtilises = new Set<string>()

  for (const nomJour of jours) {
    const sheet = workbook.addWorksheet(nomFeuilleValide(nomJour, nomsUtilises))
    sheet.columns = [
      { header: 'Tronçon', key: 'troncon', width: 10 },
      { header: 'N° Place', key: 'numero', width: 10 },
      { header: 'Offre', key: 'offre', width: 10 },
      { header: 'Observation', key: 'observation', width: 20 },
      ...passages.map((heure) => ({ header: formatHeure(heure), key: heure, width: 12 })),
    ]
    sheet.getRow(1).font = { bold: true }
    sheet.views = [{ state: 'frozen', ySplit: 1 }]

    for (const troncon of tronconsTries) {
      for (const place of deplierPlaces(troncon)) {
        const ligne: Record<string, string | number> = {
          troncon: troncon.nom,
          numero: place.numero,
          offre: place.code,
          observation: natureCode(place.code),
        }
        for (const heure of passages) ligne[heure] = ''
        sheet.addRow(ligne)
      }
    }
  }

  const buffer = await workbook.xlsx.writeBuffer()
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
  const a = document.createElement('a')
  const url = URL.createObjectURL(blob)
  a.href = url
  a.download = `${slugify(enquete.nom)}-${new Date().toISOString().slice(0, 10)}.xlsx`
  a.click()
  URL.revokeObjectURL(url)
}
