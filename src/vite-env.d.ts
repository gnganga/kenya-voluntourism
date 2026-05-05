/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string
  readonly VITE_SUPABASE_ANON_KEY: string
  readonly VITE_API_BASE_URL: string
  readonly VITE_PUBLIC_SITE_URL: string
  readonly VITE_SENTRY_DSN: string
  /** Injected in vite.config from VERCEL_GIT_COMMIT_SHA at build time */
  readonly VITE_APP_RELEASE: string
  /** Injected in vite.config from VERCEL_ENV at build time */
  readonly VITE_VERCEL_ENV: string
  /** Optional override for Sentry environment (else VERCEL_ENV / MODE) */
  readonly VITE_SENTRY_ENVIRONMENT?: string
  /** Optional Sentry release string (overrides VITE_APP_RELEASE / git SHA) */
  readonly VITE_SENTRY_RELEASE?: string
  /** Optional 0–1; default 0 in dev, 0.1 in prod. Raise temporarily for performance debugging. */
  readonly VITE_SENTRY_TRACES_SAMPLE_RATE?: string
  readonly VITE_GA4_MEASUREMENT_ID: string
  /** Stripe Payment Link or other HTTPS URL for one-time donations */
  readonly VITE_DONATE_URL: string
  /** PayPal client ID (public) for donation buttons */
  readonly VITE_PAYPAL_CLIENT_ID?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
