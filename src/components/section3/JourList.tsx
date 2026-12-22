import { useState, type MouseEvent } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../db/database'
import type { EnqueteTroncon } from '../../types/section3/enqueteTroncon'
import { creerJourEnqueteVide, type JourEnquete } from '../../types/section3/jourEnquete'
import { JourForm } from './JourForm'

interface Props {
  enquete: EnqueteTroncon
  onOuvrirJour: (jour: JourEnquete) => void
  onRetour: () => void
  onExporter: () => void
  exporting: boolean
}

export function JourList({ enquete, onOuvrirJour, onRetour, onExporter, exporting }: Props) {
  const [creationEnCours, setCreationEnCours] = useState(false)
  const jours = useLiveQuery(
    () => db.joursEnquete.where('enqueteId').equals(enquete.id).sortBy('createdAt'),
    [enquete.id],
  )
  const nbPlaces = useLiveQuery(
    () => db.placesStationnement.where('enqueteId').equals(enquete.id).count(),
    [enquete.id],
  )

  async function handleCreate(jour: JourEnquete) {
    await db.joursEnquete.put(jour)
    setCreationEnCours(false)
    onOuvrirJour(jour)
  }

  async function handleDelete(id: string, e: MouseEvent) {
    e.stopPropagation()
    if (!confirm('Supprimer ce jour et tous ses relevés de plaques ?')) return
    await db.passagesPlace.where('jourId').equals(id).delete()
    await db.joursEnquete.delete(id)
  }

  if (creationEnCours) {
    return (
      <div className="app">
        <JourForm initial={creerJourEnqueteVide(enquete.id)} onCreate={handleCreate} onCancel={() => setCreationEnCours(false)} />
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
            {enquete.zone || 'Zone non précisée'} · {nbPlaces ?? 0} place(s) inventoriée(s)
          </p>
        </div>
        <button className="btn-primary" onClick={() => setCreationEnCours(true)}>
          + Nouveau jour
        </button>
      </header>

      <div className="export-bar">
        <button onClick={onExporter} disabled={!jours?.length || exporting}>
          {exporting ? 'Export en cours…' : 'Exporter en Excel'}
        </button>
      </div>

      <ul className="fiches-list">
        {(jours ?? []).map((jour) => (
          <li key={jour.id} className="fiche-item">
            <button className="fiche-main" onClick={() => onOuvrirJour(jour)}>
              <strong>{jour.nom}</strong>
              <span className="fiche-type">{jour.passages.length} passage(s) prévu(s)</span>
            </button>
            <button className="fiche-delete" onClick={(e) => handleDelete(jour.id, e)} aria-label="Supprimer">
              ×
            </button>
          </li>
        ))}
        {jours?.length === 0 && <li className="fiche-empty">Aucun jour créé. Ajoutez le premier jour d'enquête.</li>}
      </ul>
    </div>
  )
}
