import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { CurrencyRatesProvider } from './contexts/CurrencyRatesContext'
import './index.css'
import './i18n'

import { registerSW } from 'virtual:pwa-register'

const updateSW = registerSW({
  immediate: true,
  onNeedRefresh() {
    const ar = document.documentElement.lang !== 'en'
    const bar = document.createElement('div')
    bar.setAttribute('role', 'status')
    bar.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:9999;background:#0f5c4a;color:#fff;padding:10px 12px;border-radius:10px;display:flex;gap:10px;align-items:center;justify-content:space-between;font:16px system-ui,sans-serif'
    const msg = document.createElement('span')
    msg.textContent = ar ? 'نسخة جديدة متاحة' : 'A new version is available'
    const btn = document.createElement('button')
    btn.textContent = ar ? 'حدّث' : 'Update'
    btn.style.cssText = 'padding:8px 14px;border:0;border-radius:8px;background:#fff;color:#0f5c4a;font:inherit'
    btn.onclick = () => { updateSW(true) }
    bar.append(msg, btn)
    document.body.append(bar)
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CurrencyRatesProvider>
      <App />
    </CurrencyRatesProvider>
  </StrictMode>,
)
