import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import * as Sentry from '@sentry/react'
import { HelmetProvider } from 'react-helmet-async'
import { RouterProvider } from 'react-router-dom'
import { Analytics } from './components/Analytics'
import { AppErrorBoundary } from './components/AppErrorBoundary'
import './index.css'
import './styles/layout.css'
import './styles/visit.css'
import './styles/blog-thread.css'
import './styles/donate-page.css'
import './styles/apply-page.css'
import {
  getSentryEnvironment,
  getSentryRelease,
  getSentryTracesSampleRate,
} from './lib/sentryConfig'
import { router } from './router'

const dsn = import.meta.env.VITE_SENTRY_DSN
if (dsn) {
  const release = getSentryRelease()
  Sentry.init({
    dsn,
    environment: getSentryEnvironment(),
    ...(release ? { release } : {}),
    tracesSampleRate: getSentryTracesSampleRate(),
  })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HelmetProvider>
      <AppErrorBoundary>
        <Analytics />
        <RouterProvider router={router} />
      </AppErrorBoundary>
    </HelmetProvider>
  </StrictMode>,
)
