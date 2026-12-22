import { useState, type FormEvent } from 'react'
import {
  type AireLivraison,
  type CoteVoie,
  type EtatMarquage,
  type Implantation,
  type ObservationPonctuelle,
  type TypeAire,
  COTE_VOIE_LABELS,
  ETAT_MARQUAGE_LABELS,
  IMPLANTATION_LABELS,
  OBSERVATION_LABELS,
  TYPE_AIRE_LABELS,
} from '../types/aireLivraison'
import { GeolocationField } from './GeolocationField'
import { PhotoCaptureField } from './PhotoCaptureField'

const JOURS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']

interface Props {
  initial: AireLivraison
  onSave: (aire: AireLivraison) => void
  onCancel: () => void
}

export function AireLivraisonForm({ initial, onSave, onCancel }: Props) {
  const [aire, setAire] = useState<AireLivraison>(initial)

  function update<K extends keyof AireLivraison>(key: K, value: AireLivraison[K]) {
    setAire((prev) => ({ ...prev, [key]: value, updatedAt: new Date().toISOString() }))
  }

  function toggleJour(jour: string) {
    const present = aire.joursActifs.includes(jour)
    update('joursActifs', present ? aire.joursActifs.filter((j) => j !== jour) : [...aire.joursActifs, jour])
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    onSave(aire)
  }

  return (
    <form className="aire-form" onSubmit={handleSubmit}>
      <h2>Place de livraison</h2>

      <fieldset>
        <legend>Localisation</legend>
        <GeolocationField
          latitude={aire.latitude}
          longitude={aire.longitude}
          onChange={(lat, lng) => setAire((prev) => ({ ...prev, latitude: lat, longitude: lng }))}
        />
        <label>
          N° de tronçon
          <input
            type="text"
            value={aire.tronconNumero}
            onChange={(e) => update('tronconNumero', e.target.value)}
          />
        </label>
        <label>
          Côté de voie
          <select value={aire.coteVoie} onChange={(e) => update('coteVoie', e.target.value as CoteVoie | '')}>
            <option value="">—</option>
            {Object.entries(COTE_VOIE_LABELS).map(([val, label]) => (
              <option key={val} value={val}>
                {label}
              </option>
            ))}
          </select>
          <span className="field-hint">
            Basé sur la numérotation des adresses (pair/impair), pas sur le sens de circulation.
          </span>
        </label>
        <label>
          Adresse la plus proche
          <input
            type="text"
            value={aire.adresseProche}
            onChange={(e) => update('adresseProche', e.target.value)}
          />
        </label>
      </fieldset>

      <fieldset>
        <legend>Type d'aire</legend>
        <div className="chip-group">
          {Object.entries(TYPE_AIRE_LABELS).map(([val, label]) => (
            <button
              type="button"
              key={val}
              className={aire.typeAire === val ? 'chip chip-active' : 'chip'}
              onClick={() => update('typeAire', val as TypeAire)}
            >
              {label}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend>Dimensions</legend>
        <label>
          Longueur (m)
          <input
            type="number"
            step="0.1"
            value={aire.longueurM ?? ''}
            onChange={(e) => update('longueurM', e.target.value === '' ? null : Number(e.target.value))}
          />
        </label>
        <label>
          Largeur (m)
          <input
            type="number"
            step="0.1"
            value={aire.largeurM ?? ''}
            onChange={(e) => update('largeurM', e.target.value === '' ? null : Number(e.target.value))}
          />
        </label>
        <label>
          Capacité (véhicules utilitaires)
          <input
            type="number"
            value={aire.capaciteVehiculesUtilitaires ?? ''}
            onChange={(e) =>
              update('capaciteVehiculesUtilitaires', e.target.value === '' ? null : Number(e.target.value))
            }
          />
        </label>
      </fieldset>

      <fieldset>
        <legend>Implantation</legend>
        <div className="chip-group">
          {Object.entries(IMPLANTATION_LABELS).map(([val, label]) => (
            <button
              type="button"
              key={val}
              className={aire.implantation === val ? 'chip chip-active' : 'chip'}
              onClick={() => update('implantation', val as Implantation)}
            >
              {label}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend>Réglementation</legend>
        <div className="chip-group">
          {JOURS.map((jour) => (
            <button
              type="button"
              key={jour}
              className={aire.joursActifs.includes(jour) ? 'chip chip-active' : 'chip'}
              onClick={() => toggleJour(jour)}
            >
              {jour}
            </button>
          ))}
        </div>
        <label>
          Heure début
          <input type="time" value={aire.heureDebut} onChange={(e) => update('heureDebut', e.target.value)} />
        </label>
        <label>
          Heure fin
          <input type="time" value={aire.heureFin} onChange={(e) => update('heureFin', e.target.value)} />
        </label>
        <label>
          Durée max (minutes)
          <input
            type="number"
            value={aire.dureeMaxMinutes ?? ''}
            onChange={(e) => update('dureeMaxMinutes', e.target.value === '' ? null : Number(e.target.value))}
          />
        </label>
        <label>
          Tonnage / gabarit autorisé
          <input
            type="text"
            value={aire.tonnageGabarit}
            onChange={(e) => update('tonnageGabarit', e.target.value)}
          />
        </label>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={aire.disqueLivraisonObligatoire}
            onChange={(e) => update('disqueLivraisonObligatoire', e.target.checked)}
          />
          Disque livraison obligatoire
        </label>
      </fieldset>

      <fieldset>
        <legend>Signalisation</legend>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={aire.panneauPresent}
            onChange={(e) => update('panneauPresent', e.target.checked)}
          />
          Panneau présent
        </label>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={aire.panneauLisible}
            onChange={(e) => update('panneauLisible', e.target.checked)}
          />
          Panneau lisible
        </label>
        <label>
          État du marquage au sol
          <select
            value={aire.etatMarquage}
            onChange={(e) => update('etatMarquage', e.target.value as EtatMarquage | '')}
          >
            <option value="">—</option>
            {Object.entries(ETAT_MARQUAGE_LABELS).map(([val, label]) => (
              <option key={val} value={val}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={aire.coherencePanneauMarquage}
            onChange={(e) => update('coherencePanneauMarquage', e.target.checked)}
          />
          Cohérence panneau / marquage
        </label>
      </fieldset>

      <fieldset>
        <legend>Accessibilité</legend>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={aire.bordureAbaissee}
            onChange={(e) => update('bordureAbaissee', e.target.checked)}
          />
          Bordure abaissée
        </label>
        <label>
          Distance aux commerces desservis (m)
          <input
            type="number"
            value={aire.distanceCommercesM ?? ''}
            onChange={(e) => update('distanceCommercesM', e.target.value === '' ? null : Number(e.target.value))}
          />
        </label>
        <label>
          Obstacles (potelets, mobilier urbain…)
          <input type="text" value={aire.obstacles} onChange={(e) => update('obstacles', e.target.value)} />
        </label>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={aire.pentePresente}
            onChange={(e) => update('pentePresente', e.target.checked)}
          />
          Pente présente
        </label>
      </fieldset>

      <fieldset>
        <legend>Environnement</legend>
        <label>
          Nombre de commerces dans le rayon
          <input
            type="number"
            value={aire.nombreCommercesRayon ?? ''}
            onChange={(e) => update('nombreCommercesRayon', e.target.value === '' ? null : Number(e.target.value))}
          />
        </label>
        <label>
          Rayon (m)
          <input type="number" value={aire.rayonM} onChange={(e) => update('rayonM', Number(e.target.value))} />
        </label>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={aire.presenceRestauration}
            onChange={(e) => update('presenceRestauration', e.target.checked)}
          />
          Présence de restaurants / commerces de bouche
        </label>
      </fieldset>

      <fieldset>
        <legend>Observation ponctuelle</legend>
        <div className="chip-group">
          {Object.entries(OBSERVATION_LABELS).map(([val, label]) => (
            <button
              type="button"
              key={val}
              className={aire.observation === val ? 'chip chip-active' : 'chip'}
              onClick={() => update('observation', val as ObservationPonctuelle)}
            >
              {label}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend>Photos</legend>
        <PhotoCaptureField photoIds={aire.photoIds} onChange={(ids) => update('photoIds', ids)} />
      </fieldset>

      <fieldset>
        <legend>Notes</legend>
        <textarea value={aire.notes} onChange={(e) => update('notes', e.target.value)} rows={3} />
      </fieldset>

      <div className="form-actions">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Annuler
        </button>
        <button type="submit" className="btn-primary">
          Enregistrer la place
        </button>
      </div>
    </form>
  )
}
