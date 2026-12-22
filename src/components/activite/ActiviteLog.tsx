import { useMemo } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../db/database'

interface Evenement {
  id: string
  type: 'place_livraison' | 'troncon'
  label: string
  contexte: string
  createdAt: string
  detail: string
}

interface Props {
  onRetour: () => void
}

export function ActiviteLog({ onRetour }: Props) {
  const aires = useLiveQuery(() => db.airesLivraison.toArray(), [])
  const releves = useLiveQuery(() => db.releves.toArray(), [])
  const troncons = useLiveQuery(() => db.troncons.toArray(), [])
  const enquetes = useLiveQuery(() => db.enquetesTroncon.toArray(), [])

  const evenements = useMemo<Evenement[]>(() => {
    const releveParId = new Map((releves ?? []).map((r) => [r.id, r]))
    const enqueteParId = new Map((enquetes ?? []).map((e) => [e.id, e]))

    const evAires: Evenement[] = (aires ?? []).map((aire) => {
      const releve = releveParId.get(aire.releveId)
      return {
        id: aire.id,
        type: 'place_livraison',
        label: `Tronçon ${aire.tronconNumero || '—'}`,
        contexte: releve ? `${releve.nom}${releve.zone ? ' — ' + releve.zone : ''}` : 'Relevé supprimé',
        createdAt: aire.createdAt,
        detail: `${aire.photoIds.length} photo(s)${aire.latitude !== null ? ' · GPS capturé' : ' · pas de GPS'}`,
      }
    })

    const evTroncons: Evenement[] = (troncons ?? []).map((troncon) => {
      const enquete = enqueteParId.get(troncon.enqueteId)
      const nbPlaces = troncon.groupes.reduce((s, g) => s + g.quantite, 0)
      const gps =
        troncon.latitude != null && troncon.longitude != null
          ? `GPS ${troncon.latitude.toFixed(5)}, ${troncon.longitude.toFixed(5)}`
          : 'pas de GPS'
      return {
        id: troncon.id,
        type: 'troncon',
        label: `Tronçon ${troncon.nom}`,
        contexte: enquete ? `${enquete.nom}${enquete.zone ? ' — ' + enquete.zone : ''}` : 'Enquête supprimée',
        createdAt: troncon.createdAt,
        detail: `${nbPlaces} place(s) · ${troncon.groupes.length} groupe(s) · ${gps}`,
      }
    })

    return [...evAires, ...evTroncons].sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  }, [aires, releves, troncons, enquetes])

  const jours = useMemo(() => {
    const groupes = new Map<string, Evenement[]>()
    for (const ev of evenements) {
      const jour = new Date(ev.createdAt).toLocaleDateString('fr-FR')
      if (!groupes.has(jour)) groupes.set(jour, [])
      groupes.get(jour)!.push(ev)
    }
    return [...groupes.entries()]
      .map(([jour, evs]) => {
        const premiere = new Date(evs[0].createdAt)
        const derniere = new Date(evs[evs.length - 1].createdAt)
        const dureeMin = Math.round((derniere.getTime() - premiere.getTime()) / 60000)
        return { jour, evenements: evs, premiere, derniere, dureeMin }
      })
      .sort((a, b) => b.premiere.getTime() - a.premiere.getTime())
  }, [evenements])

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <button type="button" className="btn-retour" onClick={onRetour}>
            ← Accueil
          </button>
          <h1>Suivi d'activité</h1>
          <p>Historique local de cette tablette — {evenements.length} création(s)</p>
        </div>
      </header>

      {jours.length === 0 && <p className="fiche-empty">Aucune activité enregistrée pour le moment.</p>}

      {jours.map(({ jour, evenements: evs, premiere, derniere, dureeMin }) => (
        <div key={jour} className="activite-jour">
          <div className="activite-jour-entete">
            <strong>{jour}</strong>
            <span>
              {evs.length} création(s) · de{' '}
              {premiere.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} à{' '}
              {derniere.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} ({dureeMin} min)
            </span>
          </div>
          <ul className="activite-liste">
            {evs.map((ev) => (
              <li key={`${ev.type}-${ev.id}`} className="activite-item">
                <span
                  className={
                    ev.type === 'troncon' ? 'activite-badge activite-badge-troncon' : 'activite-badge activite-badge-aire'
                  }
                >
                  {ev.type === 'troncon' ? 'Tronçon' : 'Livraison'}
                </span>
                <div className="activite-texte">
                  <strong>{ev.label}</strong>
                  <span>{ev.contexte}</span>
                  <span className="activite-detail">{ev.detail}</span>
                </div>
                <span className="activite-heure">
                  {new Date(ev.createdAt).toLocaleTimeString('fr-FR', {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                  })}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}
