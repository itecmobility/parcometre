import { useMemo, useState, type MouseEvent } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../db/database'
import type { EnqueteTroncon } from '../../types/section3/enqueteTroncon'
import { comparerTroncons, creerTronconVide, totalPlaces, type Troncon } from '../../types/section3/troncon'
import { capturerPositionSilencieuse } from '../../utils/capturerPositionSilencieuse'
import { TronconForm } from './TronconForm'
import { ExportDialog } from './ExportDialog'

interface Props {
  enquete: EnqueteTroncon
  onRetour: () => void
}

type Panneau = 'liste' | 'nouveau' | 'export' | { edition: Troncon }

export function TronconList({ enquete, onRetour }: Props) {
  const [panneau, setPanneau] = useState<Panneau>('liste')
  const [exporting, setExporting] = useState(false)

  const troncons = useLiveQuery(() => db.troncons.where('enqueteId').equals(enquete.id).toArray(), [enquete.id])
  const tronconsTries = useMemo(
    () => (troncons ? [...troncons].sort((a, b) => comparerTroncons(a.nom, b.nom)) : []),
    [troncons],
  )
  const totalGeneral = tronconsTries.reduce((s, t) => s + totalPlaces(t), 0)

  async function handleSave(troncon: Troncon) {
    let position = { latitude: troncon.latitude ?? null, longitude: troncon.longitude ?? null }
    if (position.latitude === null) {
      const captee = await capturerPositionSilencieuse()
      if (captee) position = captee
    }
    await db.troncons.put({ ...troncon, ...position, updatedAt: new Date().toISOString() })
    setPanneau('liste')
  }

  async function handleDelete(id: string, e: MouseEvent) {
    e.stopPropagation()
    if (!confirm('Supprimer ce tronçon ?')) return
    await db.troncons.delete(id)
  }

  async function handleExporter(jours: string[], passages: string[]) {
    setExporting(true)
    try {
      const { exportEnqueteTronconExcel } = await import('../../export/exportTroncon')
      await exportEnqueteTronconExcel(enquete, tronconsTries, jours, passages)
      setPanneau('liste')
    } finally {
      setExporting(false)
    }
  }

  if (panneau === 'nouveau') {
    return (
      <div className="app">
        <TronconForm initial={creerTronconVide(enquete.id)} onSave={handleSave} onCancel={() => setPanneau('liste')} />
      </div>
    )
  }

  if (typeof panneau === 'object') {
    return (
      <div className="app">
        <TronconForm initial={panneau.edition} onSave={handleSave} onCancel={() => setPanneau('liste')} />
      </div>
    )
  }

  if (panneau === 'export') {
    return (
      <div className="app">
        <ExportDialog onExporter={handleExporter} onCancel={() => setPanneau('liste')} />
      </div>
    )
  }

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <button type="button" className="btn-retour" onClick={onRetour}>
            ← Enquêtes
          </button>
          <h1>{enquete.nom}</h1>
          <p>
            {enquete.zone || 'Zone non précisée'} · {totalGeneral} place(s) au total
          </p>
        </div>
        <button className="btn-primary" onClick={() => setPanneau('nouveau')}>
          + Nouveau tronçon
        </button>
      </header>

      <div className="export-bar">
        <button onClick={() => setPanneau('export')} disabled={!tronconsTries.length || exporting}>
          {exporting ? 'Export en cours…' : 'Exporter en Excel'}
        </button>
      </div>

      <ul className="fiches-list">
        {tronconsTries.map((troncon) => (
          <li key={troncon.id} className="fiche-item">
            <button className="fiche-main" onClick={() => setPanneau({ edition: troncon })}>
              <strong>{troncon.nom}</strong>
              <span className="fiche-type">
                {totalPlaces(troncon)} place(s) · {troncon.groupes.length} groupe(s)
              </span>
            </button>
            <button className="fiche-delete" onClick={(e) => handleDelete(troncon.id, e)} aria-label="Supprimer">
              ×
            </button>
          </li>
        ))}
        {tronconsTries.length === 0 && (
          <li className="fiche-empty">Aucun tronçon pour le moment. Créez-en un pour commencer l'inventaire.</li>
        )}
      </ul>
    </div>
  )
}
