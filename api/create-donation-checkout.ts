import type { VercelRequest, VercelResponse } from '@vercel/node'
import Stripe from 'stripe'
import { SITE_NAME } from '../shared/siteBrand'
import { normalizeDonationBody } from './lib/donationPayload'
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

  if (!(await assertWithinPaymentLimit(req, res, 'create-donation-checkout'))) {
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
  const normalized = await normalizeDonationBody(body, supabase)
  if (!normalized.ok) {
    res.status(400).json({ error: normalized.error })
    return
  }
  const d = normalized.value

  let donationId: string | null = null
  if (supabase) {
    const { data, error } = await supabase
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
        payment_provider: 'stripe',
        payment_status: 'pending',
        metadata: { purpose_summary: d.purposeSummary },
      })
      .select('id')
      .single()

    if (error) {
      console.error('donations insert', error)
      res.status(500).json({ error: 'Could not start donation' })
      return
    }
    donationId = data?.id ?? null
  }

  if (!donationId) {
    res.status(500).json({ error: 'Donation record missing' })
    return
  }

  const stripe = new Stripe(secret, { apiVersion: stripeApiVersion })
  const siteUrl =
    process.env.PUBLIC_SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:5173')

  const productName =
    d.designation === 'program' && d.programTitleSnapshot
      ? `Donation — ${d.programTitleSnapshot}`
      : `Donation — ${SITE_NAME}`

  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: d.email,
      line_items: [
        {
          price_data: {
            currency: 'usd',
            unit_amount: d.amountCents,
            product_data: {
              name: productName,
              description: d.purposeSummary.slice(0, 500),
            },
          },
          quantity: 1,
        },
      ],
      success_url: `${siteUrl}/donate/success?provider=stripe&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/donate?canceled=1`,
      metadata: {
        checkoutKind: 'donation',
        donationId,
        designation: d.designation,
        programSlug: d.programSlug ?? '',
        purposeSummary: d.purposeSummary.slice(0, 450),
      },
    })

    if (supabase && session.id) {
      await supabase
        .from('donations')
        .update({ provider_reference: session.id })
        .eq('id', donationId)
    }

    res.status(200).json({ url: session.url })
  } catch (e) {
    console.error(e)
    if (supabase) {
      await supabase
        .from('donations')
        .update({ payment_status: 'failed' })
        .eq('id', donationId)
    }
    res.status(500).json({ error: 'Stripe session error' })
  }
}
