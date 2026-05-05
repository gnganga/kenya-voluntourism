import type { VercelRequest, VercelResponse } from '@vercel/node'
import { SITE_NAME } from '../shared/siteBrand'
import { amountUsdLabel } from './lib/donationPayload'
import { setCorsHeaders } from './lib/cors'
import { getPayPalContext } from './lib/paypalAuth'
import { assertWithinPaymentLimit } from './lib/rateLimit'
import { sendResendEmail } from './lib/resendEmail'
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

  if (!(await assertWithinPaymentLimit(req, res, 'capture-paypal-application-order'))) {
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

  const paypal = await getPayPalContext()
  if (!paypal) {
    res.status(503).json({ error: 'PayPal not configured' })
    return
  }

  const supabase = getSupabaseAdmin()
  if (!supabase) {
    res.status(500).json({ error: 'Database not configured' })
    return
  }

  const { data: app } = await supabase
    .from('applications')
    .select(
      'id, email, first_name, last_name, program_slug, program_title, registration_amount_cents, payment_status, paypal_order_id, stay_start_date, stay_end_date, stay_billable_days',
    )
    .eq('paypal_order_id', orderId)
    .eq('payment_provider', 'paypal')
    .maybeSingle()

  if (!app) {
    res.status(404).json({ error: 'Application not found' })
    return
  }

  if (app.payment_status === 'registration_paid') {
    res.status(200).json({ ok: true, duplicate: true })
    return
  }

  const capRes = await fetch(
    `${paypal.base}/v2/checkout/orders/${encodeURIComponent(orderId)}/capture`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${paypal.token}`,
        'Content-Type': 'application/json',
      },
    },
  )

  if (!capRes.ok) {
    console.error('PayPal capture', await capRes.text())
    await supabase
      .from('applications')
      .update({ payment_status: 'failed' })
      .eq('id', app.id)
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
      .from('applications')
      .update({ payment_status: 'failed' })
      .eq('id', app.id)
    res.status(400).json({ error: 'Payment not completed' })
    return
  }

  const capturedValue =
    captured.purchase_units?.[0]?.payments?.captures?.[0]?.amount?.value
  const capturedCents = capturedValue
    ? Math.round(parseFloat(capturedValue) * 100)
    : (app.registration_amount_cents as number)

  await supabase
    .from('applications')
    .update({
      payment_status: 'registration_paid',
      registration_amount_cents: capturedCents,
    })
    .eq('id', app.id)

  const to = app.email as string
  const programLabel =
    (app.program_title as string) ||
    (app.program_slug as string) ||
    'your program'
  const name = [app.first_name, app.last_name].filter(Boolean).join(' ')
  const stay =
    app.stay_start_date && app.stay_end_date
      ? `\n\nPreferred stay: ${app.stay_start_date} → ${app.stay_end_date}${app.stay_billable_days != null ? ` (${app.stay_billable_days} calendar days)` : ''}.`
      : ''

  await sendResendEmail(
    to,
    `Payment received — ${SITE_NAME}`,
    `${name ? `Dear ${name},\n\n` : ''}Thank you. We received your registration payment (${amountUsdLabel(capturedCents)}) for ${programLabel}.${stay}\n\nOur team will confirm placement and next steps within a few business days.`,
  )

  res.status(200).json({ ok: true })
}
