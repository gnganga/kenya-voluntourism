import type { VercelRequest, VercelResponse } from '@vercel/node'
import { createClient } from '@supabase/supabase-js'

function supabaseHealthKey(): string | undefined {
  return (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    undefined
  )
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const deep = String(req.query.deep || '').trim() === '1'
  if (!deep) {
    res.status(200).json({ ok: true, service: 'kenya-voluntourism-api' })
    return
  }

  const url = process.env.SUPABASE_URL
  const key = supabaseHealthKey()
  if (!url || !key) {
    res.status(503).json({
      ok: false,
      service: 'kenya-voluntourism-api',
      supabase: 'error',
    })
    return
  }

  try {
    const sb = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(3000) }) },
    })
    const { error } = await sb.from('programs').select('id').limit(1)
    if (error) throw error
    res.status(200).json({
      ok: true,
      service: 'kenya-voluntourism-api',
      supabase: 'ok',
    })
  } catch {
    res.status(503).json({
      ok: false,
      service: 'kenya-voluntourism-api',
      supabase: 'error',
    })
  }
}
