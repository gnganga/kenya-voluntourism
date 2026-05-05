import type { VercelRequest, VercelResponse } from '@vercel/node'
import Stripe from 'stripe'
import { formatCentsUsd } from '../shared/stayPricing'
import { normalizeApplicationBody } from './lib/applicationPayload'
import { setCorsHeaders } from './lib/cors'
import { assertWithinPaymentLimit } from './lib/rateLimit'
import { getSupabaseAdmin } from './lib/supabaseAdmin'

const stripeApiVersion = Stripe.API_VERSION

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

  if (!(await assertWithinPaymentLimit(req, res, 'create-checkout-session'))) {
    return
  }

  const secret = process.env.STRIPE_SECRET_KEY
  if (!secret) {
    res.status(503).json({ error: 'Payments not configured' })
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

  const supabase = getSupabaseAdmin()
  const normalized = await normalizeApplicationBody(body, supabase)
  if (!normalized.ok) {
    res.status(400).json({ error: normalized.error })
    return
  }
  const v = normalized.value

  let applicationId: string | null = null

  if (supabase) {
    const { data, error } = await supabase
      .from('applications')
      .insert({
        program_slug: v.programSlug,
        program_title: v.programTitle,
        stripe_price_id: v.stripePriceId,
        registration_amount_cents: v.registrationAmountCents,
        currency: v.currency,
        payment_provider: 'stripe',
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
        metadata: {
          source: 'web_checkout',
          pricing_model: 'airport_and_daily',
          catalog_stripe_price_id:
            v.stripePriceId || process.env.STRIPE_DEV_PRICE_ID || null,
        },
      })
      .select('id')
      .single()

    if (error) {
      console.error('supabase insert', error)
      res.status(500).json({ error: 'Could not create application' })
      return
    }
    applicationId = data?.id ?? null
  }

  if (!applicationId) {
    res.status(500).json({ error: 'Application record missing' })
    return
  }

  const stripe = new Stripe(secret, { apiVersion: stripeApiVersion })
  const siteUrl =
    process.env.PUBLIC_SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:5173')

  const cancelUrl = `${siteUrl}/apply?canceled=1&program=${encodeURIComponent(v.programSlug)}`

  const currencyStripe = v.currency.toLowerCase()
  const descLines = v.stayPricingLines
    .map((l) => `${l.label}: ${formatCentsUsd(l.cents)}`)
    .join(' · ')
    .slice(0, 450)

  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: v.email,
      line_items: [
        {
          price_data: {
            currency: currencyStripe,
            unit_amount: v.stayFeeCents,
            product_data: {
              name: `${v.programTitle || 'Kenya placement'} — ${v.stayBillableDays} days`,
              description: descLines || `Total ${formatCentsUsd(v.stayFeeCents)}`,
            },
          },
          quantity: 1,
        },
      ],
      success_url: `${siteUrl}/apply/success?provider=stripe&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancelUrl,
      metadata: {
        checkoutKind: 'application',
        programSlug: v.programSlug,
        applicationId,
        firstName: v.firstName,
        lastName: v.lastName,
        stayStart: v.stayStartDate,
        stayEnd: v.stayEndDate,
      },
    })

    if (supabase && session.id) {
      await supabase
        .from('applications')
        .update({ stripe_checkout_session_id: session.id })
        .eq('id', applicationId)
    }

    res.status(200).json({ url: session.url })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Stripe session error' })
  }
}
