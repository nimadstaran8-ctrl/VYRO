import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import '@fontsource-variable/vazirmatn'
import './index.css'
import App from './app/App.tsx'
import { loadHome, loadLayout } from './app/routes/routes'
import { getSiteLanguage, localizedPath } from './constants/seo'
import { useLanguageStore } from './stores/languageStore'

const language = getSiteLanguage(window.location.pathname)
if (window.location.pathname === '/' || window.location.pathname === '/en/' || window.location.pathname === '/en') {
  void Promise.all([loadLayout(), loadHome()]).catch(() => {})
}
useLanguageStore.getState().setLanguage(language)
document.documentElement.lang = language
document.documentElement.dir = language === 'fa' ? 'rtl' : 'ltr'

// Deployed client routes can receive the same initial HTML as the Persian homepage.
if (window.location.pathname !== '/') {
  document.querySelector('[data-site-identity]')?.remove()
}

function renderStorefront() {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <HelmetProvider>
        <BrowserRouter basename={localizedPath('/', language)}>
          <App />
        </BrowserRouter>
      </HelmetProvider>
    </StrictMode>,
  )
}

const homeStyles = document.querySelector<HTMLLinkElement>('link[data-home-styles]')
if (homeStyles?.media === 'not all') {
  // Keep the immediately styled homepage visible until the app styles are ready.
  homeStyles.addEventListener('load', renderStorefront, { once: true })
  homeStyles.addEventListener('error', renderStorefront, { once: true })
} else {
  renderStorefront()
}
