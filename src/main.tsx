import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './i18n/config'
import './index.css'
import App from './App.tsx'
import RacesProvider from './components/RacesProvider'
import { loadAnalytics, savedConsent } from './data/analytics'

if (savedConsent() === 'granted') loadAnalytics()

// Not hydrateRoot: the pre-rendered page can differ from this visitor's (saved
// consent, newer races, wide screen), so React draws it afresh in one go.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <RacesProvider>
        <App />
      </RacesProvider>
    </BrowserRouter>
  </StrictMode>,
)
