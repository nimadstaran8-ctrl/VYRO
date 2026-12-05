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

const mobileStyles = document.querySelector<HTMLLinkElement>('link[data-mobile-styles]')
if (mobileStyles?.media === 'not all' && !window.matchMedia('(min-width: 640px)').matches) {
  // Keep the immediately styled homepage visible until the app styles are ready.
  mobileStyles.addEventListener('load', renderStorefront, { once: true })
  mobileStyles.addEventListener('error', renderStorefront, { once: true })
} else {
  renderStorefront()
}
