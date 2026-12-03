import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/archivo/wdth.css'
import '@fontsource/shadows-into-light'
import '@fontsource/reenie-beanie'
import './index.css'
import { Analytics } from '@vercel/analytics/react'
import App from './App'

// a reload always starts at the very top (don't restore the old scroll spot)
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
window.scrollTo(0, 0)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    {/* Vercel Web Analytics (page views; only reports on Vercel deployments) */}
    <Analytics />
  </StrictMode>,
)
