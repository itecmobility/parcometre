import { useState, type FormEvent } from 'react'
import type { Releve } from '../types/releve'

interface Props {
  onCreate: (releve: Releve) => void
  onCancel: () => void
  creerVide: () => Releve
}

export function ReleveForm({ onCreate, onCancel, creerVide }: Props) {
  const [nom, setNom] = useState('')
  const [zone, setZone] = useState('')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!nom.trim()) return
    const releve = creerVide()
    releve.nom = nom.trim()
    releve.zone = zone.trim()
    onCreate(releve)
  }

  return (
    <form className="releve-form" onSubmit={handleSubmit}>
      <h2>Nouveau relevé</h2>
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
        <input
          type="text"
          value={zone}
          onChange={(e) => setZone(e.target.value)}
          placeholder="Ex. Malo-les-Bains"
        />
      </label>
      <div className="form-actions">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Annuler
        </button>
        <button type="submit" className="btn-primary" disabled={!nom.trim()}>
          Créer le relevé
        </button>
      </div>
    </form>
  )
}
