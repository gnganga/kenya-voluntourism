import type { VercelRequest, VercelResponse } from '@vercel/node'
import { getSupabaseAdmin } from './supabaseAdmin'

let warnedMissingSupabase = false

export function getClientIp(req: VercelRequest): string {
  const xff = req.headers['x-forwarded-for']
  if (typeof xff === 'string' && xff.length > 0) {
    return xff.split(',')[0].trim()
  }
  const xri = req.headers['x-real-ip']
  if (typeof xri === 'string') return xri.trim()
  return ''
}

function warnOnceIfNoSupabase() {
  if (warnedMissingSupabase) return
  warnedMissingSupabase = true
  const prodLike =
    process.env.VERCEL_ENV === 'production' ||
    process.env.VERCEL_ENV === 'preview' ||
    process.env.NODE_ENV === 'production'
  console.warn(
    `[rate-limit] Supabase server env is missing (SUPABASE_URL + SUPABASE_SECRET_KEY/SUPABASE_SERVICE_ROLE_KEY) — payment POSTs are not rate-limited.${prodLike ? ' Configure Supabase admin env for production hardening (see README).' : ''}`,
  )
}

/**
 * Per-IP sliding window for payment-related POST handlers.
 * Uses Supabase RPC `consume_payment_rate_limit` (migration-managed).
 * If Supabase admin env is missing: allows the request and logs once.
 *
 * @returns `false` if the response was already sent with 429
 */
export async function assertWithinPaymentLimit(
  req: VercelRequest,
  res: VercelResponse,
  routeKey: string,
): Promise<boolean> {
  const supabase = getSupabaseAdmin()
  if (!supabase) {
    warnOnceIfNoSupabase()
    return true
  }

  const ip = getClientIp(req) || 'unknown'
  const limit = Math.max(
    1,
    Math.min(500, Number(process.env.PAYMENT_RATE_LIMIT_PER_WINDOW) || 20),
  )
  const windowSec = Math.max(
    10,
    Math.min(3600, Number(process.env.PAYMENT_RATE_LIMIT_WINDOW_SEC) || 60),
  )

  const { data, error } = await supabase.rpc('consume_payment_rate_limit', {
    p_route_key: routeKey,
    p_identifier: ip,
    p_limit: limit,
    p_window_seconds: windowSec,
  })

  if (error) {
    console.error('[rate-limit] Supabase RPC failed', error)
    return true
  }

  const result = Array.isArray(data) ? data[0] : null
  if (!result?.allowed) {
    const resetMs = Number(result?.reset_epoch_ms || Date.now() + 1000)
    const retryAfter = Math.max(1, Math.ceil((resetMs - Date.now()) / 1000))
    res.setHeader('Retry-After', String(retryAfter))
    res.status(429).json({ error: 'Too many requests' })
    return false
  }

  return true
}
