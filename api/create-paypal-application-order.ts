import type { VercelRequest, VercelResponse } from '@vercel/node'
import { formatCentsUsd } from '../shared/stayPricing'
import { normalizeApplicationBody } from './lib/applicationPayload'
import { setCorsHeaders } from './lib/cors'
import { getPayPalContext } from './lib/paypalAuth'
import { assertWithinPaymentLimit } from './lib/rateLimit'
import { getSupabaseAdmin } from './lib/supabaseAdmin'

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

  if (!(await assertWithinPaymentLimit(req, res, 'create-paypal-application-order'))) {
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

  const paypal = await getPayPalContext()
  if (!paypal) {
    res.status(503).json({ error: 'PayPal not configured' })
    return
  }

  const supabase = getSupabaseAdmin()
  const normalized = await normalizeApplicationBody(body, supabase)
  if (!normalized.ok) {
    res.status(400).json({ error: normalized.error })
    return
  }
  const v = normalized.value

  if (v.currency !== 'USD') {
    res.status(400).json({
      error: 'PayPal checkout currently supports USD programs only. Use card checkout for other currencies.',
    })
    return
  }

  if (!supabase) {
    res.status(500).json({ error: 'Database not configured' })
    return
  }

  const { data: row, error: insErr } = await supabase
    .from('applications')
    .insert({
      program_slug: v.programSlug,
      program_title: v.programTitle,
      stripe_price_id: v.stripePriceId,
      registration_amount_cents: v.registrationAmountCents,
      currency: v.currency,
      payment_provider: 'paypal',
      email: v.email,
      first_name: v.firstName,
      last_name: v.lastName,
      phone: v.phone,
      start_preference: v.startPreference,
      notes: v.notes,
      stay_start_date: v.stayStartDate,
      stay_end_date: v.stayEndDate,
      stay_billable_days: v.stayBillableDays,
      stay_fee_cents: v.stayFeeCents,
      stay_pricing_breakdown: v.stayPricingLines,
      metadata: { source: 'paypal_checkout', pricing_model: 'airport_and_daily' },
    })
    .select('id')
    .single()

  if (insErr || !row?.id) {
    console.error('applications insert', insErr)
    res.status(500).json({ error: 'Could not create application' })
    return
  }

  const applicationId = row.id as string
  const value = (v.registrationAmountCents / 100).toFixed(2)
  const label = v.programTitle || v.programSlug
  const desc = `${v.stayBillableDays} days · ${formatCentsUsd(v.stayFeeCents)}`

  const orderRes = await fetch(`${paypal.base}/v2/checkout/orders`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${paypal.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      intent: 'CAPTURE',
      purchase_units: [
        {
          reference_id: applicationId,
          custom_id: applicationId,
          description: `Placement — ${label} · ${desc}`.slice(0, 120),
          amount: {
            currency_code: v.currency,
            value,
          },
        },
      ],
    }),
  })

  if (!orderRes.ok) {
    console.error('PayPal order', await orderRes.text())
    await supabase.from('applications').delete().eq('id', applicationId)
    res.status(502).json({ error: 'PayPal order failed' })
    return
  }

  const order = (await orderRes.json()) as { id: string }
  await supabase
    .from('applications')
    .update({ paypal_order_id: order.id })
    .eq('id', applicationId)

  res.status(200).json({ orderId: order.id })
}
