import { useEffect, useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../db/database'
import { formatHeure } from '../../types/section3/enqueteTroncon'
import type { EnqueteTroncon } from '../../types/section3/enqueteTroncon'
import type { JourEnquete } from '../../types/section3/jourEnquete'
import { comparerTroncons, creerPlaceVide, type PlaceStationnement } from '../../types/section3/place'
import { creerPassageVide } from '../../types/section3/passagePlace'
import { categorieCode } from '../../types/section3/codesOffre'
import { NouvellePlaceForm } from './NouvellePlaceForm'

interface Props {
  enquete: EnqueteTroncon
  jour: JourEnquete
  onRetour: () => void
}

export function SaisiePlaces({ enquete, jour, onRetour }: Props) {
  const [heureActive, setHeureActive] = useState(jour.passages[0])
  const [ajoutEnCours, setAjoutEnCours] = useState(false)

  const places = useLiveQuery(
    () => db.placesStationnement.where('enqueteId').equals(enquete.id).toArray(),
    [enquete.id],
  )
  const passages = useLiveQuery(() => db.passagesPlace.where('jourId').equals(jour.id).toArray(), [jour.id])

  const placesTriees = useMemo(() => {
    if (!places) return []
    return [...places].sort((a, b) => comparerTroncons(a.tronconNumero, b.tronconNumero) || a.numeroPlace - b.numeroPlace)
  }, [places])

  const passageParPlaceHeure = useMemo(() => {
    const map = new Map<string, string>()
    for (const p of passages ?? []) map.set(`${p.placeId}__${p.heure}`, p.plaque)
    return map
  }, [passages])

  const [brouillon, setBrouillon] = useState<Record<string, string>>({})

  useEffect(() => {
    const init: Record<string, string> = {}
    for (const place of placesTriees) init[place.id] = passageParPlaceHeure.get(`${place.id}__${heureActive}`) ?? ''
    setBrouillon(init)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [heureActive, placesTriees.length, passages])

  const comptesRemplis = useMemo(() => {
    const compte: Record<string, number> = {}
    for (const heure of jour.passages) {
      compte[heure] = (passages ?? []).filter((p) => p.heure === heure && p.vide === false && p.plaque.trim() !== '').length
        + (passages ?? []).filter((p) => p.heure === heure && p.vide === true).length
    }
    return compte
  }, [passages, jour.passages])

  async function commitPlaque(placeId: string, plaque: string, vide: boolean) {
    const existante = (passages ?? []).find((p) => p.placeId === placeId && p.heure === heureActive)
    if (existante) {
      await db.passagesPlace.put({ ...existante, plaque, vide, updatedAt: new Date().toISOString() })
    } else {
      const nouveau = creerPassageVide(placeId, jour.id, heureActive)
      nouveau.plaque = plaque
      nouveau.vide = vide
      await db.passagesPlace.put(nouveau)
    }
  }

  function handleChangePlaque(placeId: string, value: string) {
    setBrouillon((prev) => ({ ...prev, [placeId]: value.toUpperCase() }))
  }

  async function handleBlurPlaque(placeId: string) {
    const valeur = brouillon[placeId] ?? ''
    await commitPlaque(placeId, valeur, false)
  }

  async function handleMarquerVide(placeId: string) {
    setBrouillon((prev) => ({ ...prev, [placeId]: '' }))
    await commitPlaque(placeId, '', true)
  }

  const prochainNumero = (troncon: string) => {
    const nums = placesTriees.filter((p) => p.tronconNumero === troncon).map((p) => p.numeroPlace)
    return nums.length ? Math.max(...nums) + 1 : 1
  }

  const dernierTroncon = placesTriees.length ? placesTriees[placesTriees.length - 1].tronconNumero : 'T1'

  async function handleCreerPlace(troncon: string, numero: number, codeOffre: string, plaque: string) {
    const nouvellePlace: PlaceStationnement = creerPlaceVide(enquete.id, troncon, numero, codeOffre)
    await db.placesStationnement.put(nouvellePlace)
    if (plaque) {
      await commitPlaque(nouvellePlace.id, plaque, false)
    }
    setAjoutEnCours(false)
  }

  let tronconCourant = ''

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <button type="button" className="btn-retour" onClick={onRetour}>
            ← {enquete.nom}
          </button>
          <h1>{jour.nom}</h1>
          <p>{placesTriees.length} place(s) à relever</p>
        </div>
        <button className="btn-primary" onClick={() => setAjoutEnCours(true)}>
          + Nouvelle place
        </button>
      </header>

      <div className="passage-selector">
        {jour.passages.map((heure) => (
          <button
            key={heure}
            type="button"
            className={heure === heureActive ? 'passage-tab passage-tab-active' : 'passage-tab'}
            onClick={() => setHeureActive(heure)}
          >
            <span>{formatHeure(heure)}</span>
            <span className="passage-tab-count">
              {comptesRemplis[heure] ?? 0}/{placesTriees.length}
            </span>
          </button>
        ))}
      </div>

      {ajoutEnCours && (
        <div className="nouvelle-place-panel">
          <NouvellePlaceForm
            tronconParDefaut={dernierTroncon}
            numeroParDefaut={prochainNumero(dernierTroncon)}
            onCreate={handleCreerPlace}
            onCancel={() => setAjoutEnCours(false)}
          />
        </div>
      )}

      <ul className="places-list">
        {placesTriees.map((place) => {
          const afficherEntete = place.tronconNumero !== tronconCourant
          tronconCourant = place.tronconNumero
          const existante = (passages ?? []).find((p) => p.placeId === place.id && p.heure === heureActive)
          const estVide = existante?.vide ?? false
          const categorie = categorieCode(place.codeOffre)
          return (
            <li key={place.id}>
              {afficherEntete && <div className="troncon-separateur">Tronçon {place.tronconNumero}</div>}
              <div className="place-row">
                <div className="place-info">
                  <span className="place-numero">N°{place.numeroPlace}</span>
                  <span className={categorie === 'interdit' ? 'code-badge code-badge-interdit' : 'code-badge code-badge-autorise'}>
                    {place.codeOffre}
                  </span>
                </div>
                <div className="place-saisie">
                  <input
                    type="text"
                    className={estVide ? 'place-input place-input-vide' : 'place-input'}
                    value={estVide ? '' : (brouillon[place.id] ?? '')}
                    placeholder={estVide ? 'VIDE' : 'Plaque'}
                    disabled={estVide}
                    onChange={(e) => handleChangePlaque(place.id, e.target.value)}
                    onBlur={() => handleBlurPlaque(place.id)}
                  />
                  <button
                    type="button"
                    className={estVide ? 'btn-vide btn-vide-active' : 'btn-vide'}
                    onClick={() => (estVide ? commitPlaque(place.id, '', false) : handleMarquerVide(place.id))}
                  >
                    Vide
                  </button>
                </div>
              </div>
            </li>
          )
        })}
        {placesTriees.length === 0 && (
          <li className="fiche-empty">Aucune place pour le moment. Ajoutez la première en marchant le tronçon.</li>
        )}
      </ul>
    </div>
  )
}
