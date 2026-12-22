import { useState, type FormEvent } from 'react'
import { PASSAGES_PAR_DEFAUT, formatHeure } from '../../types/section3/enqueteTroncon'

interface Props {
  onExporter: (jours: string[], passages: string[]) => void
  onCancel: () => void
}

export function ExportDialog({ onExporter, onCancel }: Props) {
  const [jours, setJours] = useState<string[]>(['Jeudi'])
  const [nouveauJour, setNouveauJour] = useState('')
  const [passages, setPassages] = useState<string[]>([...PASSAGES_PAR_DEFAUT])
  const [nouvelleHeure, setNouvelleHeure] = useState('')

  function ajouterJour() {
    const nom = nouveauJour.trim()
    if (!nom || jours.includes(nom)) return
    setJours([...jours, nom])
    setNouveauJour('')
  }

  function supprimerJour(nom: string) {
    setJours(jours.filter((j) => j !== nom))
  }

  function ajouterPassage() {
    if (!nouvelleHeure || passages.includes(nouvelleHeure)) return
    setPassages([...passages, nouvelleHeure].sort())
    setNouvelleHeure('')
  }

  function supprimerPassage(heure: string) {
    setPassages(passages.filter((p) => p !== heure))
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (jours.length === 0 || passages.length === 0) return
    onExporter(jours, passages)
  }

  return (
    <form className="releve-form" onSubmit={handleSubmit}>
      <h2>Exporter en Excel</h2>

      <label>
        Jours de l'enquête (une feuille par jour)
        <div className="passages-list">
          {jours.map((j) => (
            <span key={j} className="chip chip-active passage-chip">
              {j}
              <button type="button" onClick={() => supprimerJour(j)} aria-label="Retirer ce jour">
                ×
              </button>
            </span>
          ))}
        </div>
        <div className="passage-add">
          <input
            type="text"
            value={nouveauJour}
            onChange={(e) => setNouveauJour(e.target.value)}
            placeholder="Ex. Samedi"
          />
          <button type="button" onClick={ajouterJour} disabled={!nouveauJour.trim()}>
            + Ajouter
          </button>
        </div>
      </label>

      <label>
        Passages horaires (colonnes à remplir)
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
        <button type="submit" className="btn-primary" disabled={jours.length === 0 || passages.length === 0}>
          Générer l'Excel
        </button>
      </div>
    </form>
  )
}
