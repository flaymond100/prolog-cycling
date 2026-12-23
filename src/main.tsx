import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './i18n/config'
import './index.css'
import App from './App.tsx'
import RacesProvider from './components/RacesProvider'
import { loadAnalytics, savedConsent } from './data/analytics'

if (savedConsent() === 'granted') loadAnalytics()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <RacesProvider>
        <App />
      </RacesProvider>
    </BrowserRouter>
  </StrictMode>,
)
