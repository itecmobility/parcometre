import { useRef } from 'react'

interface Props {
  onOuvrirSection5: () => void
  onOuvrirSection3: () => void
  onOuvrirActivite: () => void
}

const TAPS_REQUIS = 5
const DELAI_RESET_MS = 2000

export function Accueil({ onOuvrirSection5, onOuvrirSection3, onOuvrirActivite }: Props) {
  const compteur = useRef(0)
  const dernierTap = useRef(0)

  function handleTapTitre() {
    const maintenant = Date.now()
    if (maintenant - dernierTap.current > DELAI_RESET_MS) compteur.current = 0
    dernierTap.current = maintenant
    compteur.current += 1
    if (compteur.current >= TAPS_REQUIS) {
      compteur.current = 0
      onOuvrirActivite()
    }
  }

  return (
    <div className="accueil">
      <header className="accueil-header">
        <h1 onClick={handleTapTitre}>Parcomètre</h1>
        <p>Itecmobility — choisissez le type de relevé</p>
      </header>

      <div className="section-cards">
        <button type="button" className="section-card section-card-active" onClick={onOuvrirSection3}>
          <span className="section-badge section-badge-ok">Disponible</span>
          <h2>Relevé à pied par tronçon</h2>
          <p>Section 3 — inventaire rapide de l'offre de stationnement par tronçon, export Excel prêt à remplir.</p>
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
