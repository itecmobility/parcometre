import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from './db/database'
import { Accueil } from './components/Accueil'
import { ReleveList } from './components/ReleveList'
import { AireLivraisonForm } from './components/AireLivraisonForm'
import { creerAireLivraisonVide, TYPE_AIRE_LABELS, type AireLivraison } from './types/aireLivraison'
import type { Releve } from './types/releve'
import './App.css'

type Vue =
  | { page: 'accueil' }
  | { page: 'releves' }
  | { page: 'fiches'; releve: Releve }
  | { page: 'formulaire'; releve: Releve; aire: AireLivraison }

function App() {
  const [vue, setVue] = useState<Vue>({ page: 'accueil' })
  const [exporting, setExporting] = useState<'excel' | 'pdf' | null>(null)

  const releveActuel = vue.page === 'fiches' || vue.page === 'formulaire' ? vue.releve : null
  const aires = useLiveQuery(
    () =>
      releveActuel
        ? db.airesLivraison.where('releveId').equals(releveActuel.id).reverse().sortBy('createdAt')
        : Promise.resolve([] as AireLivraison[]),
    [releveActuel?.id],
  )

  async function handleSave(aire: AireLivraison) {
    await db.airesLivraison.put(aire)
    if (vue.page === 'formulaire') setVue({ page: 'fiches', releve: vue.releve })
  }

  async function handleDelete(id: string) {
    if (!confirm('Supprimer cette fiche ?')) return
    const aire = await db.airesLivraison.get(id)
    if (aire) for (const photoId of aire.photoIds) await db.photos.delete(photoId)
    await db.airesLivraison.delete(id)
  }

  async function handleExportExcel() {
    if (!aires || aires.length === 0 || !releveActuel) return
    setExporting('excel')
    try {
      const { exportAiresLivraisonExcel } = await import('./export/exportExcel')
      await exportAiresLivraisonExcel(aires, releveActuel)
    } finally {
      setExporting(null)
    }
  }

  async function handleExportPdf() {
    if (!aires || aires.length === 0 || !releveActuel) return
    setExporting('pdf')
    try {
      const { exportAiresLivraisonPdf } = await import('./export/exportPdf')
      await exportAiresLivraisonPdf(aires, releveActuel)
    } finally {
      setExporting(null)
    }
  }

  if (vue.page === 'accueil') {
    return <Accueil onOuvrirSection5={() => setVue({ page: 'releves' })} />
  }

  if (vue.page === 'releves') {
    return (
      <ReleveList
        onOuvrirReleve={(releve) => setVue({ page: 'fiches', releve })}
        onRetour={() => setVue({ page: 'accueil' })}
      />
    )
  }

  if (vue.page === 'formulaire') {
    return (
      <div className="app">
        <AireLivraisonForm
          initial={vue.aire}
          onSave={handleSave}
          onCancel={() => setVue({ page: 'fiches', releve: vue.releve })}
        />
      </div>
    )
  }

  const releve = vue.releve

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <button type="button" className="btn-retour" onClick={() => setVue({ page: 'releves' })}>
            ← Relevés
          </button>
          <h1>{releve.nom}</h1>
          <p>{releve.zone || 'Zone non précisée'}</p>
        </div>
        <button
          className="btn-primary"
          onClick={() => setVue({ page: 'formulaire', releve, aire: creerAireLivraisonVide(releve.id) })}
        >
          + Nouvelle fiche
        </button>
      </header>

      <div className="export-bar">
        <button onClick={handleExportExcel} disabled={!aires?.length || exporting !== null}>
          {exporting === 'excel' ? 'Export en cours…' : 'Exporter en Excel'}
        </button>
        <button onClick={handleExportPdf} disabled={!aires?.length || exporting !== null}>
          {exporting === 'pdf' ? 'Export en cours…' : 'Exporter en PDF'}
        </button>
      </div>

      <ul className="fiches-list">
        {(aires ?? []).map((aire) => (
          <li key={aire.id} className="fiche-item">
            <button className="fiche-main" onClick={() => setVue({ page: 'formulaire', releve, aire })}>
              <strong>Tronçon {aire.tronconNumero || '—'}</strong>
              <span>{aire.adresseProche || 'Adresse non renseignée'}</span>
              <span className="fiche-type">
                {aire.typeAire ? TYPE_AIRE_LABELS[aire.typeAire] : 'Type non défini'}
                {' · '}
                {aire.photoIds.length} photo(s)
              </span>
            </button>
            <button className="fiche-delete" onClick={() => handleDelete(aire.id)} aria-label="Supprimer">
              ×
            </button>
          </li>
        ))}
        {aires?.length === 0 && <li className="fiche-empty">Aucune fiche enregistrée pour ce relevé.</li>}
      </ul>
    </div>
  )
}

export default App
