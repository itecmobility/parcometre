import { useState, type FormEvent } from 'react'
import type { EnqueteTroncon } from '../../types/section3/enqueteTroncon'

interface Props {
  onCreate: (enquete: EnqueteTroncon) => void
  onCancel: () => void
  creerVide: () => EnqueteTroncon
}

export function EnqueteForm({ onCreate, onCancel, creerVide }: Props) {
  const [nom, setNom] = useState('')
  const [zone, setZone] = useState('')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!nom.trim()) return
    const enquete = creerVide()
    enquete.nom = nom.trim()
    enquete.zone = zone.trim()
    onCreate(enquete)
  }

  return (
    <form className="releve-form" onSubmit={handleSubmit}>
      <h2>Nouvelle enquête</h2>
      <label>
        Nom de l'enquête
        <input
          type="text"
          value={nom}
          onChange={(e) => setNom(e.target.value)}
          placeholder="Ex. Enquête stationnement Dunkerque"
          autoFocus
        />
      </label>
      <label>
        Zone / ville
        <input type="text" value={zone} onChange={(e) => setZone(e.target.value)} placeholder="Ex. Grand Large" />
      </label>
      <div className="form-actions">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Annuler
        </button>
        <button type="submit" className="btn-primary" disabled={!nom.trim()}>
          Créer l'enquête
        </button>
      </div>
    </form>
  )
}
