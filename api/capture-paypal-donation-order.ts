import type { VercelRequest, VercelResponse } from '@vercel/node'
import { SITE_NAME } from '../shared/siteBrand'
import {
  amountUsdLabel,
  purposeLineFromNormalized,
  type DonationDesignation,
} from './lib/donationPayload'
import { formatDonationReceiptText, sendResendEmail } from './lib/resendEmail'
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
  if (!res.ok) return null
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

  if (!(await assertWithinPaymentLimit(req, res, 'capture-paypal-donation-order'))) {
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

  const orderId = String(body.orderId || '').trim()
  if (!orderId) {
    res.status(400).json({ error: 'Missing orderId' })
    return
  }

  const auth = await paypalAccessToken()
  if (!auth) {
    res.status(503).json({ error: 'PayPal not configured' })
    return
  }

  const supabase = getSupabaseAdmin()
  if (!supabase) {
    res.status(500).json({ error: 'Database not configured' })
    return
  }

  const { data: donation } = await supabase
    .from('donations')
    .select(
      'id, donor_email, donor_name, amount_cents, payment_status, designation, program_title_snapshot, program_slug, purpose_note, provider_reference',
    )
    .eq('provider_reference', orderId)
    .eq('payment_provider', 'paypal')
    .maybeSingle()

  if (!donation) {
    res.status(404).json({ error: 'Donation not found' })
    return
  }

  if (donation.payment_status === 'completed') {
    res.status(200).json({ ok: true, duplicate: true })
    return
  }

  const capRes = await fetch(
    `${auth.base}/v2/checkout/orders/${encodeURIComponent(orderId)}/capture`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${auth.token}`,
        'Content-Type': 'application/json',
      },
    },
  )

  if (!capRes.ok) {
    console.error('PayPal capture', await capRes.text())
    await supabase
      .from('donations')
      .update({ payment_status: 'failed' })
      .eq('id', donation.id)
    res.status(502).json({ error: 'Capture failed' })
    return
  }

  const captured = (await capRes.json()) as {
    status?: string
    purchase_units?: Array<{
      payments?: {
        captures?: Array<{ amount?: { value?: string } }>
      }
    }>
  }

  if (captured.status !== 'COMPLETED') {
    await supabase
      .from('donations')
      .update({ payment_status: 'failed' })
      .eq('id', donation.id)
    res.status(400).json({ error: 'Payment not completed' })
    return
  }

  const capturedValue =
    captured.purchase_units?.[0]?.payments?.captures?.[0]?.amount?.value
  const capturedCents = capturedValue
    ? Math.round(parseFloat(capturedValue) * 100)
    : (donation.amount_cents as number)

  if (
    Math.abs(capturedCents - (donation.amount_cents as number)) > 2
  ) {
    console.error('PayPal amount mismatch', donation.id, capturedCents, donation.amount_cents)
  }

  await supabase
    .from('donations')
    .update({
      payment_status: 'completed',
      amount_cents: capturedCents,
    })
    .eq('id', donation.id)

  const designation = donation.designation as DonationDesignation
  const purposeLine = purposeLineFromNormalized({
    designation,
    programTitleSnapshot: donation.program_title_snapshot as string | null,
    programSlug: donation.program_slug as string | null,
    purposeNote: donation.purpose_note as string | null,
  })

  const sent = await sendResendEmail(
    donation.donor_email as string,
    `Thank you for your gift — ${SITE_NAME}`,
    formatDonationReceiptText({
      amountLabel: amountUsdLabel(capturedCents),
      purposeLine,
      donorName: donation.donor_name as string | null,
    }),
  )

  if (sent) {
    await supabase
      .from('donations')
      .update({ receipt_sent_at: new Date().toISOString() })
      .eq('id', donation.id)
  }

  res.status(200).json({ ok: true })
}
