import { useState, type FormEvent } from 'react'
import { CODES_OFFRE } from '../../types/section3/codesOffre'

interface Props {
  tronconParDefaut: string
  numeroParDefaut: number
  onCreate: (troncon: string, numero: number, codeOffre: string, plaque: string) => void
  onCancel: () => void
}

export function NouvellePlaceForm({ tronconParDefaut, numeroParDefaut, onCreate, onCancel }: Props) {
  const [troncon, setTroncon] = useState(tronconParDefaut)
  const [numero, setNumero] = useState(numeroParDefaut)
  const [codeOffre, setCodeOffre] = useState('')
  const [plaque, setPlaque] = useState('')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!troncon.trim() || !codeOffre) return
    onCreate(troncon.trim(), numero, codeOffre, plaque.trim().toUpperCase())
  }

  return (
    <form className="nouvelle-place-form" onSubmit={handleSubmit}>
      <h3>Nouvelle place</h3>
      <div className="nouvelle-place-row">
        <label>
          Tronçon
          <input type="text" value={troncon} onChange={(e) => setTroncon(e.target.value)} autoFocus />
        </label>
        <label>
          N° place
          <input
            type="number"
            value={numero}
            onChange={(e) => setNumero(Number(e.target.value))}
            min={1}
          />
        </label>
      </div>
      <label>
        Code offre
        <select value={codeOffre} onChange={(e) => setCodeOffre(e.target.value)}>
          <option value="">— Choisir un code —</option>
          <optgroup label="Stationnement autorisé">
            {CODES_OFFRE.filter((c) => c.categorie === 'autorise').map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} — {c.label}
              </option>
            ))}
          </optgroup>
          <optgroup label="Stationnement interdit">
            {CODES_OFFRE.filter((c) => c.categorie === 'interdit').map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} — {c.label}
              </option>
            ))}
          </optgroup>
        </select>
      </label>
      <label>
        Plaque (passage en cours, facultatif)
        <input
          type="text"
          value={plaque}
          onChange={(e) => setPlaque(e.target.value.toUpperCase())}
          placeholder="Laisser vide si place libre"
        />
      </label>
      <div className="form-actions">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Annuler
        </button>
        <button type="submit" className="btn-primary" disabled={!troncon.trim() || !codeOffre}>
          Ajouter la place
        </button>
      </div>
    </form>
  )
}
