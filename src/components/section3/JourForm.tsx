import { useState, type FormEvent } from 'react'
import { formatHeure } from '../../types/section3/enqueteTroncon'
import type { JourEnquete } from '../../types/section3/jourEnquete'

interface Props {
  initial: JourEnquete
  onCreate: (jour: JourEnquete) => void
  onCancel: () => void
}

export function JourForm({ initial, onCreate, onCancel }: Props) {
  const [nom, setNom] = useState('')
  const [passages, setPassages] = useState<string[]>(initial.passages)
  const [nouvelleHeure, setNouvelleHeure] = useState('')

  function ajouterPassage() {
    if (!nouvelleHeure) return
    if (passages.includes(nouvelleHeure)) return
    setPassages([...passages, nouvelleHeure].sort())
    setNouvelleHeure('')
  }

  function supprimerPassage(heure: string) {
    setPassages(passages.filter((p) => p !== heure))
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!nom.trim() || passages.length === 0) return
    onCreate({ ...initial, nom: nom.trim(), passages })
  }

  return (
    <form className="releve-form" onSubmit={handleSubmit}>
      <h2>Nouveau jour d'enquête</h2>
      <label>
        Nom du jour
        <input
          type="text"
          value={nom}
          onChange={(e) => setNom(e.target.value)}
          placeholder="Ex. Jeudi, Samedi, 14 mars..."
          autoFocus
        />
      </label>

      <label>
        Passages horaires de ce jour
        <div className="passages-list">
          {passages.map((heure) => (
            <span key={heure} className="chip chip-active passage-chip">
              {formatHeure(heure)}
              <button type="button" onClick={() => supprimerPassage(heure)} aria-label="Retirer ce passage">
                ×
              </button>
            </span>
          ))}
        </div>
        <div className="passage-add">
          <input type="time" value={nouvelleHeure} onChange={(e) => setNouvelleHeure(e.target.value)} />
          <button type="button" onClick={ajouterPassage} disabled={!nouvelleHeure}>
            + Ajouter
          </button>
        </div>
      </label>

      <div className="form-actions">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Annuler
        </button>
        <button type="submit" className="btn-primary" disabled={!nom.trim() || passages.length === 0}>
          Créer le jour
        </button>
      </div>
    </form>
  )
}
