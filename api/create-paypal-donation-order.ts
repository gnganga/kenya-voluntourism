import type { VercelRequest, VercelResponse } from '@vercel/node'
import { SITE_NAME } from '../shared/siteBrand'
import { normalizeDonationBody } from './lib/donationPayload'
import { setCorsHeaders } from './lib/cors'
import { assertWithinPaymentLimit } from './lib/rateLimit'
import { getSupabaseAdmin } from './lib/supabaseAdmin'

async function paypalAccessToken(): Promise<{ token: string; base: string } | null> {
  const id = process.env.PAYPAL_CLIENT_ID
  const secret = process.env.PAYPAL_CLIENT_SECRET
  const base =
    process.env.PAYPAL_API_BASE || 'https://api-m.sandbox.paypal.com'
  if (!id || !secret) return null
  const auth = Buffer.from(`${id}:${secret}`).toString('base64')
  const res = await fetch(`${base}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  })
  if (!res.ok) {
    console.error('PayPal token', await res.text())
    return null
  }
  const data = (await res.json()) as { access_token: string }
  return { token: data.access_token, base }
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
) {
  const origin = (req.headers.origin as string) || undefined
  setCorsHeaders(res, origin)

  if (req.method === 'OPTIONS') {
    res.status(204).end()
    return
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  if (!(await assertWithinPaymentLimit(req, res, 'create-paypal-donation-order'))) {
    return
  }

  let body: Record<string, unknown>
  try {
    body =
      typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {}
  } catch {
    res.status(400).json({ error: 'Invalid JSON' })
    return
  }

  const auth = await paypalAccessToken()
  if (!auth) {
    res.status(503).json({ error: 'PayPal not configured' })
    return
  }

  const supabase = getSupabaseAdmin()
  const normalized = await normalizeDonationBody(body, supabase)
  if (!normalized.ok) {
    res.status(400).json({ error: normalized.error })
    return
  }
  const d = normalized.value

  if (!supabase) {
    res.status(500).json({ error: 'Database not configured' })
    return
  }

  const { data: row, error: insErr } = await supabase
    .from('donations')
    .insert({
      donor_email: d.email,
      donor_name: d.donorName,
      amount_cents: d.amountCents,
      currency: 'USD',
      designation: d.designation,
      program_slug: d.programSlug,
      program_title_snapshot: d.programTitleSnapshot,
      purpose_note: d.purposeNote,
      payment_provider: 'paypal',
      payment_status: 'pending',
      metadata: { purpose_summary: d.purposeSummary },
    })
    .select('id')
    .single()

  if (insErr || !row?.id) {
    console.error('donations insert', insErr)
    res.status(500).json({ error: 'Could not start donation' })
    return
  }

  const donationId = row.id as string
  const value = (d.amountCents / 100).toFixed(2)
  const description =
    d.purposeSummary.length > 120
      ? `${d.purposeSummary.slice(0, 117)}...`
      : d.purposeSummary

  const orderRes = await fetch(`${auth.base}/v2/checkout/orders`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${auth.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      intent: 'CAPTURE',
      purchase_units: [
        {
          reference_id: donationId,
          custom_id: donationId,
          description: `${SITE_NAME} — ${description}`,
          amount: {
            currency_code: 'USD',
            value,
          },
        },
      ],
    }),
  })

  if (!orderRes.ok) {
    console.error('PayPal order', await orderRes.text())
    await supabase
      .from('donations')
      .update({ payment_status: 'failed' })
      .eq('id', donationId)
    res.status(502).json({ error: 'PayPal order failed' })
    return
  }

  const order = (await orderRes.json()) as { id: string }
  await supabase
    .from('donations')
    .update({ provider_reference: order.id })
    .eq('id', donationId)

  res.status(200).json({ orderId: order.id })
}
