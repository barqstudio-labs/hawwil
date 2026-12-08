import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { CurrencyRatesProvider } from './contexts/CurrencyRatesContext'
import './index.css'
import './i18n'

import { registerSW } from 'virtual:pwa-register'

registerSW({ immediate: true })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CurrencyRatesProvider>
      <App />
    </CurrencyRatesProvider>
  </StrictMode>,
)
