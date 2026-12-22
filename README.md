# Parcomètre

Application web de relevé d'offre de stationnement et aires de livraison pour les équipes terrain d'ITEC ETUDES.

Pensée pour une utilisation sur tablette, hors connexion : les fiches sont stockées localement (IndexedDB) puis exportées en Excel ou PDF (photos incluses).

## Développement

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

Déployé automatiquement sur GitHub Pages via GitHub Actions à chaque push sur `main`.

## État d'avancement

- [x] Section 5 — Fiche aire de livraison (formulaire, stockage local, export Excel/PDF avec photos)
- [ ] Section 3 — Relevé à pied par tronçon (à venir)
