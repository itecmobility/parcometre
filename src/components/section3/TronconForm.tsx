import { useState, type FormEvent, type KeyboardEvent } from 'react'
import { CODES_OFFRE, libelleCode } from '../../types/section3/codesOffre'
import type { GroupePlaces, Troncon } from '../../types/section3/troncon'

const CODES_FREQUENTS = ['10', '15', '11', '14', '13.2', '13.1']

interface Props {
  initial: Troncon
  onSave: (troncon: Troncon) => void
  onCancel: () => void
}

export function TronconForm({ initial, onSave, onCancel }: Props) {
  const [nom, setNom] = useState(initial.nom)
  const [groupes, setGroupes] = useState<GroupePlaces[]>(initial.groupes)
  const [quantite, setQuantite] = useState<number | ''>('')
  const [codeChoisi, setCodeChoisi] = useState('')
  const [autreCode, setAutreCode] = useState(false)

  const total = groupes.reduce((s, g) => s + g.quantite, 0)

  function ajouterGroupe() {
    if (!quantite || quantite <= 0 || !codeChoisi) return
    setGroupes([...groupes, { code: codeChoisi, quantite: Number(quantite) }])
    setQuantite('')
    setCodeChoisi('')
  }

  function handleKeyDownQuantite(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault()
      ajouterGroupe()
    }
  }

  function supprimerGroupe(index: number) {
    setGroupes(groupes.filter((_, i) => i !== index))
  }

  function marquerSansOffre() {
    setGroupes([{ code: '0', quantite: 1 }])
    setQuantite('')
    setCodeChoisi('')
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!nom.trim() || groupes.length === 0) return
    onSave({ ...initial, nom: nom.trim(), groupes })
  }

  return (
    <form className="releve-form" onSubmit={handleSubmit}>
      <h2>Nouveau tronçon</h2>
      <label>
        Nom du tronçon
        <input type="text" value={nom} onChange={(e) => setNom(e.target.value)} placeholder="Ex. T1" autoFocus />
      </label>

      <label>
        Ajouter un groupe de places (dans l'ordre du relevé)
        <div className="groupe-add">
          <input
            type="number"
            min={1}
            value={quantite}
            onChange={(e) => setQuantite(e.target.value === '' ? '' : Number(e.target.value))}
            onKeyDown={handleKeyDownQuantite}
            placeholder="Qté"
            className="groupe-quantite"
          />
          <div className="groupe-codes">
            {CODES_FREQUENTS.map((code) => (
              <button
                key={code}
                type="button"
                className={codeChoisi === code ? 'chip chip-active' : 'chip'}
                onClick={() => setCodeChoisi(code)}
              >
                {libelleCode(code)}
              </button>
            ))}
            <button type="button" className={autreCode ? 'chip chip-active' : 'chip'} onClick={() => setAutreCode(!autreCode)}>
              Autre code…
            </button>
          </div>
          {autreCode && (
            <select value={codeChoisi} onChange={(e) => setCodeChoisi(e.target.value)}>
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
          )}
          <button type="button" className="btn-secondary" onClick={ajouterGroupe} disabled={!quantite || !codeChoisi}>
            + Ajouter le groupe
          </button>
        </div>
      </label>

      <button type="button" className="btn-lien" onClick={marquerSansOffre}>
        Ce tronçon n'a aucune offre de stationnement
      </button>

      {groupes.length > 0 && (
        <div className="groupes-liste">
          {groupes.map((g, i) => (
            <div key={i} className="groupe-item">
              <span>
                {g.quantite} × {libelleCode(g.code)}
              </span>
              <button type="button" onClick={() => supprimerGroupe(i)} aria-label="Retirer ce groupe">
                ×
              </button>
            </div>
          ))}
          <div className="groupe-total">Total : {total} place(s)</div>
        </div>
      )}

      <div className="form-actions">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Annuler
        </button>
        <button type="submit" className="btn-primary" disabled={!nom.trim() || groupes.length === 0}>
          Créer le tronçon ({total} places)
        </button>
      </div>
    </form>
  )
}
