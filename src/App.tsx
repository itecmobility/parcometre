import { useState } from 'react'
import { Accueil } from './components/Accueil'
import { Section5App } from './components/Section5App'
import { Section3App } from './components/Section3App'
import { ActiviteLog } from './components/activite/ActiviteLog'
import './App.css'

type Vue = { page: 'accueil' } | { page: 'section5' } | { page: 'section3' } | { page: 'activite' }

function App() {
  const [vue, setVue] = useState<Vue>({ page: 'accueil' })

  if (vue.page === 'section5') {
    return <Section5App onRetourAccueil={() => setVue({ page: 'accueil' })} />
  }

  if (vue.page === 'section3') {
    return <Section3App onRetourAccueil={() => setVue({ page: 'accueil' })} />
  }

  if (vue.page === 'activite') {
    return <ActiviteLog onRetour={() => setVue({ page: 'accueil' })} />
  }

  return (
    <Accueil
      onOuvrirSection5={() => setVue({ page: 'section5' })}
      onOuvrirSection3={() => setVue({ page: 'section3' })}
      onOuvrirActivite={() => setVue({ page: 'activite' })}
    />
  )
}

export default App
