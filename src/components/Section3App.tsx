import { useState } from 'react'
import { EnqueteList } from './section3/EnqueteList'
import { JourList } from './section3/JourList'
import { SaisiePlaces } from './section3/SaisiePlaces'
import type { EnqueteTroncon } from '../types/section3/enqueteTroncon'
import type { JourEnquete } from '../types/section3/jourEnquete'

type Vue =
  | { page: 'enquetes' }
  | { page: 'jours'; enquete: EnqueteTroncon }
  | { page: 'saisie'; enquete: EnqueteTroncon; jour: JourEnquete }

interface Props {
  onRetourAccueil: () => void
}

export function Section3App({ onRetourAccueil }: Props) {
  const [vue, setVue] = useState<Vue>({ page: 'enquetes' })
  const [exporting, setExporting] = useState(false)

  async function handleExporter(enquete: EnqueteTroncon) {
    setExporting(true)
    try {
      const { exportEnqueteTronconExcel } = await import('../export/exportTroncon')
      await exportEnqueteTronconExcel(enquete)
    } finally {
      setExporting(false)
    }
  }

  if (vue.page === 'enquetes') {
    return <EnqueteList onOuvrirEnquete={(enquete) => setVue({ page: 'jours', enquete })} onRetour={onRetourAccueil} />
  }

  if (vue.page === 'jours') {
    return (
      <JourList
        enquete={vue.enquete}
        onOuvrirJour={(jour) => setVue({ page: 'saisie', enquete: vue.enquete, jour })}
        onRetour={() => setVue({ page: 'enquetes' })}
        onExporter={() => handleExporter(vue.enquete)}
        exporting={exporting}
      />
    )
  }

  return (
    <SaisiePlaces
      enquete={vue.enquete}
      jour={vue.jour}
      onRetour={() => setVue({ page: 'jours', enquete: vue.enquete })}
    />
  )
}
