import { Outlet, useRouteLoaderData } from 'react-router-dom'
import { CookieConsent } from '../components/CookieConsent'
import { Footer } from '../components/Footer'
import { Header } from '../components/Header'
import { StickyCta } from '../components/StickyCta'
import type { SiteSettings } from '../types/content'

export type RootLoaderData = { settings: SiteSettings | null }

export function RootLayout() {
  const data = useRouteLoaderData('root') as RootLoaderData | undefined
  const settings = data?.settings ?? null

  return (
    <div className="app-shell">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Header settings={settings} />
      <main id="main" className="site-main">
        <Outlet />
      </main>
      <Footer settings={settings} />
      <StickyCta />
      <CookieConsent />
    </div>
  )
}
