import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from './db/database'
import { AireLivraisonForm } from './components/AireLivraisonForm'
import { creerAireLivraisonVide, TYPE_AIRE_LABELS, type AireLivraison } from './types/aireLivraison'
import './App.css'

type Vue = { page: 'liste' } | { page: 'formulaire'; aire: AireLivraison }

function App() {
  const [vue, setVue] = useState<Vue>({ page: 'liste' })
  const [exporting, setExporting] = useState<'excel' | 'pdf' | null>(null)
  const aires = useLiveQuery(() => db.airesLivraison.orderBy('createdAt').reverse().toArray(), [])

  async function handleSave(aire: AireLivraison) {
    await db.airesLivraison.put(aire)
    setVue({ page: 'liste' })
  }

  async function handleDelete(id: string) {
    if (!confirm('Supprimer cette fiche ?')) return
    await db.airesLivraison.delete(id)
  }

  async function handleExportExcel() {
    if (!aires || aires.length === 0) return
    setExporting('excel')
    try {
      const { exportAiresLivraisonExcel } = await import('./export/exportExcel')
      await exportAiresLivraisonExcel(aires)
    } finally {
      setExporting(null)
    }
  }

  async function handleExportPdf() {
    if (!aires || aires.length === 0) return
    setExporting('pdf')
    try {
      const { exportAiresLivraisonPdf } = await import('./export/exportPdf')
      await exportAiresLivraisonPdf(aires)
    } finally {
      setExporting(null)
    }
  }

  if (vue.page === 'formulaire') {
    return (
      <div className="app">
        <AireLivraisonForm
          initial={vue.aire}
          onSave={handleSave}
          onCancel={() => setVue({ page: 'liste' })}
        />
      </div>
    )
  }

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1>Parcomètre</h1>
          <p>Relevé des aires de livraison — ITEC ETUDES</p>
        </div>
        <button className="btn-primary" onClick={() => setVue({ page: 'formulaire', aire: creerAireLivraisonVide() })}>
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
            <button className="fiche-main" onClick={() => setVue({ page: 'formulaire', aire })}>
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
        {aires?.length === 0 && <li className="fiche-empty">Aucune fiche enregistrée pour le moment.</li>}
      </ul>
    </div>
  )
}

export default App
