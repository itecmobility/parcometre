import { useState, type MouseEvent } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/database'
import { creerReleveVide, type Releve } from '../types/releve'
import { ReleveForm } from './ReleveForm'

interface Props {
  onOuvrirReleve: (releve: Releve) => void
  onRetour: () => void
}

export function ReleveList({ onOuvrirReleve, onRetour }: Props) {
  const [creationEnCours, setCreationEnCours] = useState(false)
  const releves = useLiveQuery(() => db.releves.orderBy('createdAt').reverse().toArray(), [])
  const comptesParReleve = useLiveQuery(async () => {
    const aires = await db.airesLivraison.toArray()
    const compteur: Record<string, number> = {}
    for (const aire of aires) compteur[aire.releveId] = (compteur[aire.releveId] ?? 0) + 1
    return compteur
  }, [])

  async function handleCreate(releve: Releve) {
    await db.releves.put(releve)
    setCreationEnCours(false)
    onOuvrirReleve(releve)
  }

  async function handleDelete(id: string, e: MouseEvent) {
    e.stopPropagation()
    if (!confirm('Supprimer ce relevé et toutes ses fiches ?')) return
    const aires = await db.airesLivraison.where('releveId').equals(id).toArray()
    for (const aire of aires) {
      for (const photoId of aire.photoIds) await db.photos.delete(photoId)
    }
    await db.airesLivraison.where('releveId').equals(id).delete()
    await db.releves.delete(id)
  }

  if (creationEnCours) {
    return (
      <div className="app">
        <ReleveForm onCreate={handleCreate} onCancel={() => setCreationEnCours(false)} creerVide={creerReleveVide} />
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
          <h1>Aires de livraison</h1>
          <p>Sélectionnez ou créez un relevé</p>
        </div>
        <button className="btn-primary" onClick={() => setCreationEnCours(true)}>
          + Nouveau relevé
        </button>
      </header>

      <ul className="fiches-list">
        {(releves ?? []).map((releve) => (
          <li key={releve.id} className="fiche-item">
            <button className="fiche-main" onClick={() => onOuvrirReleve(releve)}>
              <strong>{releve.nom}</strong>
              <span>{releve.zone || 'Zone non précisée'}</span>
              <span className="fiche-type">
                {comptesParReleve?.[releve.id] ?? 0} fiche(s) · {new Date(releve.createdAt).toLocaleDateString('fr-FR')}
              </span>
            </button>
            <button className="fiche-delete" onClick={(e) => handleDelete(releve.id, e)} aria-label="Supprimer">
              ×
            </button>
          </li>
        ))}
        {releves?.length === 0 && (
          <li className="fiche-empty">Aucun relevé pour le moment. Créez-en un pour commencer la saisie.</li>
        )}
      </ul>
    </div>
  )
}
