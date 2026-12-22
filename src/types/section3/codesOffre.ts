export interface CodeOffre {
  code: string
  label: string
  categorie: 'interdit' | 'autorise'
}

export const CODES_OFFRE: CodeOffre[] = [
  { code: '0', label: 'Travaux', categorie: 'interdit' },
  { code: '1', label: 'Interdit par panneau ou marquage au sol', categorie: 'interdit' },
  { code: '2', label: 'Interdit couloir bus', categorie: 'interdit' },
  { code: '3', label: 'Interdit arrêt bus', categorie: 'interdit' },
  { code: '4', label: 'Interdit passage piéton', categorie: 'interdit' },
  { code: '5', label: 'Interdit bateau pavé', categorie: 'interdit' },
  { code: '6', label: 'Interdit piste cyclable', categorie: 'interdit' },
  { code: '7', label: 'Interdit à cheval sur le trottoir', categorie: 'interdit' },
  { code: '8', label: 'Interdit carrefour ou angle de rue', categorie: 'interdit' },
  { code: '9', label: 'Interdit double file', categorie: 'interdit' },
  { code: '18', label: 'Caddies / Chariots', categorie: 'interdit' },
  { code: '10', label: 'Autorisé gratuit', categorie: 'autorise' },
  { code: '11', label: 'Autorisé zone bleue', categorie: 'autorise' },
  { code: '12', label: 'À cheval autorisé ou toléré', categorie: 'autorise' },
  { code: '13.1', label: 'Réservé VL électrique', categorie: 'autorise' },
  { code: '13.2', label: 'GIC/GIG', categorie: 'autorise' },
  { code: '13.3', label: '2 roues', categorie: 'autorise' },
  { code: '13.4', label: 'Dépose minute', categorie: 'autorise' },
  { code: '13.5', label: 'Réservé autres', categorie: 'autorise' },
  { code: '14', label: 'Réservé livraison', categorie: 'autorise' },
  { code: '15', label: 'Payant rotatif', categorie: 'autorise' },
  { code: '16', label: 'Réservé car', categorie: 'autorise' },
  { code: '17', label: 'Toléré ou autorisé trottoir', categorie: 'autorise' },
  { code: '134', label: 'Réservé véhicules électriques', categorie: 'autorise' },
  { code: '135', label: 'Réservé familles', categorie: 'autorise' },
]

export function libelleCode(code: string): string {
  const entry = CODES_OFFRE.find((c) => c.code === code)
  return entry ? `${entry.code} — ${entry.label}` : code
}

export function natureCode(code: string): string {
  return CODES_OFFRE.find((c) => c.code === code)?.label ?? code
}

export function categorieCode(code: string): 'interdit' | 'autorise' | null {
  return CODES_OFFRE.find((c) => c.code === code)?.categorie ?? null
}
