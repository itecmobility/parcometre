import { useState, type MouseEvent } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../db/database'
import { creerEnqueteTronconVide, type EnqueteTroncon } from '../../types/section3/enqueteTroncon'
import { totalPlaces } from '../../types/section3/troncon'
import { EnqueteForm } from './EnqueteForm'

interface Props {
  onOuvrirEnquete: (enquete: EnqueteTroncon) => void
  onRetour: () => void
}

export function EnqueteList({ onOuvrirEnquete, onRetour }: Props) {
  const [creationEnCours, setCreationEnCours] = useState(false)
  const enquetes = useLiveQuery(() => db.enquetesTroncon.orderBy('createdAt').reverse().toArray(), [])
  const comptesParEnquete = useLiveQuery(async () => {
    const troncons = await db.troncons.toArray()
    const compteur: Record<string, number> = {}
    for (const troncon of troncons) compteur[troncon.enqueteId] = (compteur[troncon.enqueteId] ?? 0) + totalPlaces(troncon)
    return compteur
  }, [])

  async function handleCreate(enquete: EnqueteTroncon) {
    await db.enquetesTroncon.put(enquete)
    setCreationEnCours(false)
    onOuvrirEnquete(enquete)
  }

  async function handleDelete(id: string, e: MouseEvent) {
    e.stopPropagation()
    if (!confirm('Supprimer cette enquête et tous ses tronçons ?')) return
    await db.troncons.where('enqueteId').equals(id).delete()
    await db.enquetesTroncon.delete(id)
  }

  if (creationEnCours) {
    return (
      <div className="app">
        <EnqueteForm onCreate={handleCreate} onCancel={() => setCreationEnCours(false)} creerVide={creerEnqueteTronconVide} />
      </div>
    )
  }

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <button type="button" className="btn-retour" onClick={onRetour}>
            ← Accueil
          </button>
          <h1>Relevé à pied par tronçon</h1>
          <p>Sélectionnez ou créez une enquête</p>
        </div>
        <button className="btn-primary" onClick={() => setCreationEnCours(true)}>
          + Nouvelle enquête
        </button>
      </header>

      <ul className="fiches-list">
        {(enquetes ?? []).map((enquete) => (
          <li key={enquete.id} className="fiche-item">
            <button className="fiche-main" onClick={() => onOuvrirEnquete(enquete)}>
              <strong>{enquete.nom}</strong>
              <span>{enquete.zone || 'Zone non précisée'}</span>
              <span className="fiche-type">
                {comptesParEnquete?.[enquete.id] ?? 0} place(s) ·{' '}
                {new Date(enquete.createdAt).toLocaleDateString('fr-FR')}
              </span>
            </button>
            <button className="fiche-delete" onClick={(e) => handleDelete(enquete.id, e)} aria-label="Supprimer">
              ×
            </button>
          </li>
        ))}
        {enquetes?.length === 0 && (
          <li className="fiche-empty">Aucune enquête pour le moment. Créez-en une pour commencer.</li>
        )}
      </ul>
    </div>
  )
}
