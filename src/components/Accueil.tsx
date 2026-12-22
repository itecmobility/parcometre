interface Props {
  onOuvrirSection5: () => void
}

export function Accueil({ onOuvrirSection5 }: Props) {
  return (
    <div className="accueil">
      <header className="accueil-header">
        <h1>Parcomètre</h1>
        <p>ITEC ETUDES — choisissez le type de relevé</p>
      </header>

      <div className="section-cards">
        <button type="button" className="section-card section-card-active" onClick={onOuvrirSection5}>
          <span className="section-badge section-badge-ok">Disponible</span>
          <h2>Aires de livraison</h2>
          <p>Section 5 — une place par aire, décrite en détail : dimensions, réglementation, signalisation, accessibilité et photos.</p>
        </button>

        <div className="section-card section-card-disabled">
          <span className="section-badge section-badge-wip">En cours de développement</span>
          <h2>Relevé à pied par tronçon</h2>
          <p>Section 3 — relevé exhaustif de l'offre de stationnement par tronçon, rue par rue.</p>
        </div>
      </div>
    </div>
  )
}
