/**
 * Client Sentry tags — used by `main.tsx` and documented in README / .env.example.
 */
export function getSentryEnvironment(): string {
  const override = import.meta.env.VITE_SENTRY_ENVIRONMENT?.trim()
  if (override) return override

  const vercel = import.meta.env.VITE_VERCEL_ENV
  if (vercel === 'production') return 'production'
  if (vercel === 'preview') return 'preview'
  if (vercel === 'development') return 'development'

  return import.meta.env.MODE
}

export function getSentryRelease(): string | undefined {
  const manual = import.meta.env.VITE_SENTRY_RELEASE?.trim()
  if (manual) return manual
  const sha = import.meta.env.VITE_APP_RELEASE?.trim()
  return sha || undefined
}

/** 0 in development to reduce noise; 0.1 in production builds. Override with VITE_SENTRY_TRACES_SAMPLE_RATE (0–1). */
export function getSentryTracesSampleRate(): number {
  const raw = import.meta.env.VITE_SENTRY_TRACES_SAMPLE_RATE?.trim()
  if (raw !== undefined && raw !== '') {
    const n = Number(raw)
    if (!Number.isNaN(n) && n >= 0 && n <= 1) return n
  }
  return import.meta.env.MODE === 'development' ? 0 : 0.1
}
