interface Props {
  onOuvrirSection5: () => void
  onOuvrirSection3: () => void
}

export function Accueil({ onOuvrirSection5, onOuvrirSection3 }: Props) {
  return (
    <div className="accueil">
      <header className="accueil-header">
        <h1>Parcomètre</h1>
        <p>ITEC ETUDES — choisissez le type de relevé</p>
      </header>

      <div className="section-cards">
        <button type="button" className="section-card section-card-active" onClick={onOuvrirSection3}>
          <span className="section-badge section-badge-ok">Disponible</span>
          <h2>Relevé à pied par tronçon</h2>
          <p>Section 3 — relevé de l'offre de stationnement par tronçon, suivi des plaques passage par passage.</p>
        </button>

        <button type="button" className="section-card section-card-active" onClick={onOuvrirSection5}>
          <span className="section-badge section-badge-ok">Disponible</span>
          <h2>Aires de livraison</h2>
          <p>Section 5 — une place par aire, décrite en détail : dimensions, réglementation, signalisation, accessibilité et photos.</p>
        </button>
      </div>
    </div>
  )
}
