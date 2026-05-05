import type { VercelResponse } from '@vercel/node'

/**
 * Strict CORS for browser POSTs to `api/*`.
 *
 * - `Access-Control-Allow-Origin` is set only when the request `Origin` is in
 *   `ALLOWED_ORIGINS` (comma-separated, exact match) or, outside production,
 *   when it is a local Vite dev origin (`localhost` / `127.0.0.1` on port 5173).
 * - In production (`VERCEL_ENV === 'production'` or `NODE_ENV === 'production'`),
 *   if `ALLOWED_ORIGINS` is empty, we do **not** reflect `VERCEL_URL`, first list
 *   entry, or `*`. Omitted `Access-Control-Allow-Origin` means browsers block
 *   cross-origin calls until you configure the allow-list (same-origin `/api`
 *   requests from your site still work without CORS).
 */
const LOCAL_VITE_ORIGINS = new Set([
  'http://localhost:5173',
  'http://127.0.0.1:5173',
])

function parseAllowedOrigins(): string[] {
  return (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
}

function isProductionCors(): boolean {
  return (
    process.env.VERCEL_ENV === 'production' ||
    process.env.NODE_ENV === 'production'
  )
}

function resolveAllowOrigin(origin: string | undefined): string | null {
  const allowList = parseAllowedOrigins()
  const prod = isProductionCors()

  if (!origin) {
    return null
  }

  if (allowList.includes(origin)) {
    return origin
  }

  if (!prod && LOCAL_VITE_ORIGINS.has(origin)) {
    return origin
  }

  return null
}

export function setCorsHeaders(res: VercelResponse, origin?: string) {
  const allowOrigin = resolveAllowOrigin(origin)

  if (allowOrigin) {
    res.setHeader('Access-Control-Allow-Origin', allowOrigin)
    res.setHeader('Vary', 'Origin')
  }

  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'content-type')
}
