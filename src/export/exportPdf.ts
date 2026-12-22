import pdfMake from 'pdfmake/build/pdfmake'
import pdfFonts from 'pdfmake/build/vfs_fonts'
import type { Content, TDocumentDefinitions } from 'pdfmake/interfaces'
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

;(pdfMake as unknown as { vfs: unknown }).vfs = (pdfFonts as unknown as { vfs: unknown }).vfs

async function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}

const bool = (v: boolean) => (v ? 'Oui' : 'Non')

export async function exportAiresLivraisonPdf(aires: AireLivraison[], releve: Releve): Promise<void> {
  const content: Content[] = [
    { text: releve.nom, style: 'titre' },
    { text: releve.zone || 'ITEC ETUDES — Parcomètre', style: 'sousTitre' },
    { text: `Généré le ${new Date().toLocaleString('fr-FR')}`, style: 'meta', margin: [0, 0, 0, 16] },
  ]

  for (const [index, aire] of aires.entries()) {
    const photos: Content[] = []
    for (const photoId of aire.photoIds) {
      const photo = await db.photos.get(photoId)
      if (!photo) continue
      const dataUrl = await blobToDataUrl(photo.blob)
      photos.push({ image: dataUrl, width: 150, margin: [0, 4, 8, 4] })
    }

    content.push(
      { text: `Fiche ${index + 1} — Tronçon ${aire.tronconNumero || '—'}`, style: 'fiche', pageBreak: index === 0 ? undefined : 'before' },
      {
        columns: [
          {
            width: '*',
            table: {
              widths: ['45%', '55%'],
              body: [
                ['Adresse proche', aire.adresseProche || '—'],
                ['Côté de voie', aire.coteVoie ? COTE_VOIE_LABELS[aire.coteVoie] : '—'],
                [
                  'Position GPS',
                  aire.latitude !== null && aire.longitude !== null
                    ? `${aire.latitude.toFixed(6)}, ${aire.longitude.toFixed(6)}`
                    : '—',
                ],
                ['Type d\'aire', aire.typeAire ? TYPE_AIRE_LABELS[aire.typeAire] : '—'],
                ['Implantation', aire.implantation ? IMPLANTATION_LABELS[aire.implantation] : '—'],
                [
                  'Dimensions',
                  `${aire.longueurM ?? '—'} m × ${aire.largeurM ?? '—'} m, capacité ${
                    aire.capaciteVehiculesUtilitaires ?? '—'
                  } VUL`,
                ],
                ['Jours actifs', aire.joursActifs.join(', ') || '—'],
                ['Plage horaire', aire.heureDebut && aire.heureFin ? `${aire.heureDebut} – ${aire.heureFin}` : '—'],
                ['Durée max', aire.dureeMaxMinutes ? `${aire.dureeMaxMinutes} min` : '—'],
                ['Tonnage / gabarit', aire.tonnageGabarit || '—'],
                ['Disque livraison obligatoire', bool(aire.disqueLivraisonObligatoire)],
                ['Panneau présent / lisible', `${bool(aire.panneauPresent)} / ${bool(aire.panneauLisible)}`],
                ['État marquage', aire.etatMarquage ? ETAT_MARQUAGE_LABELS[aire.etatMarquage] : '—'],
                ['Cohérence panneau / marquage', bool(aire.coherencePanneauMarquage)],
                ['Bordure abaissée', bool(aire.bordureAbaissee)],
                ['Distance commerces desservis', aire.distanceCommercesM ? `${aire.distanceCommercesM} m` : '—'],
                ['Obstacles', aire.obstacles || '—'],
                ['Pente présente', bool(aire.pentePresente)],
                ['Commerces dans un rayon', `${aire.nombreCommercesRayon ?? '—'} (rayon ${aire.rayonM} m)`],
                ['Restauration à proximité', bool(aire.presenceRestauration)],
                ['Observation ponctuelle', aire.observation ? OBSERVATION_LABELS[aire.observation] : '—'],
                ['Notes', aire.notes || '—'],
              ],
            },
            layout: 'lightHorizontalLines',
          },
        ],
        margin: [0, 8, 0, 8],
      },
    )

    if (photos.length > 0) {
      content.push({ text: 'Photos', style: 'sousTitreFiche' }, { columns: photos.slice(0, 2) })
      if (photos.length > 2) {
        for (let i = 2; i < photos.length; i += 2) {
          content.push({ columns: photos.slice(i, i + 2) })
        }
      }
    }
  }

  const docDefinition: TDocumentDefinitions = {
    content,
    styles: {
      titre: { fontSize: 20, bold: true },
      sousTitre: { fontSize: 12, color: '#475569' },
      meta: { fontSize: 9, color: '#94a3b8' },
      fiche: { fontSize: 14, bold: true, margin: [0, 0, 0, 6] },
      sousTitreFiche: { fontSize: 11, bold: true, margin: [0, 4, 0, 2] },
    },
    defaultStyle: { fontSize: 9 },
  }

  pdfMake.createPdf(docDefinition).download(`${slugify(releve.nom)}-${new Date().toISOString().slice(0, 10)}.pdf`)
}
