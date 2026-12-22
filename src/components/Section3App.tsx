import { useState } from 'react'
import { EnqueteList } from './section3/EnqueteList'
import { TronconList } from './section3/TronconList'
import type { EnqueteTroncon } from '../types/section3/enqueteTroncon'

type Vue = { page: 'enquetes' } | { page: 'troncons'; enquete: EnqueteTroncon }

interface Props {
  onRetourAccueil: () => void
}

export function Section3App({ onRetourAccueil }: Props) {
  const [vue, setVue] = useState<Vue>({ page: 'enquetes' })

  if (vue.page === 'enquetes') {
    return <EnqueteList onOuvrirEnquete={(enquete) => setVue({ page: 'troncons', enquete })} onRetour={onRetourAccueil} />
  }

  return <TronconList enquete={vue.enquete} onRetour={() => setVue({ page: 'enquetes' })} />
}
