import type { VercelRequest, VercelResponse } from '@vercel/node'
import { buffer } from 'micro'
import Stripe from 'stripe'
import { SITE_NAME } from '../../shared/siteBrand'
import {
  amountUsdLabel,
  purposeLineFromNormalized,
  type DonationDesignation,
} from '../lib/donationPayload'
import { formatDonationReceiptText, sendResendEmail } from '../lib/resendEmail'
import { getSupabaseAdmin } from '../lib/supabaseAdmin'

export const config = {
  api: {
    bodyParser: false,
  },
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
) {
  if (req.method !== 'POST') {
    res.status(405).send('Method Not Allowed')
    return
  }

  const secret = process.env.STRIPE_SECRET_KEY
  const whSecret = process.env.STRIPE_WEBHOOK_SECRET
  if (!secret || !whSecret) {
    res.status(503).send('Not configured')
    return
  }

  const stripe = new Stripe(secret, { apiVersion: Stripe.API_VERSION })
  const sig = req.headers['stripe-signature']
  if (!sig || typeof sig !== 'string') {
    res.status(400).send('Missing signature')
    return
  }

  let event: Stripe.Event
  try {
    const rawBody = await buffer(req)
    event = stripe.webhooks.constructEvent(rawBody, sig, whSecret)
  } catch (err) {
    console.error('Webhook signature verification failed', err)
    res.status(400).send('Bad signature')
    return
  }

  const supabase = getSupabaseAdmin()
  if (supabase) {
    const { data: existing } = await supabase
      .from('webhook_events')
      .select('id')
      .eq('stripe_event_id', event.id)
      .maybeSingle()

    if (existing) {
      res.json({ received: true, duplicate: true })
      return
    }

    const { error: insErr } = await supabase.from('webhook_events').insert({
      stripe_event_id: event.id,
      type: event.type,
      payload: event as unknown as Record<string, unknown>,
    })

    if (insErr) {
      console.error('webhook_events insert', insErr)
      res.status(500).send('Persistence error')
      return
    }
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session
    const email =
      session.customer_details?.email || session.customer_email || ''
    const checkoutKind = session.metadata?.checkoutKind
    const donationId = session.metadata?.donationId

    if (
      checkoutKind === 'donation' &&
      donationId &&
      supabase
    ) {
      const amountTotal = session.amount_total ?? 0
      const { data: existing } = await supabase
        .from('donations')
        .select(
          'id, donor_email, donor_name, amount_cents, designation, program_title_snapshot, program_slug, purpose_note, payment_status',
        )
        .eq('id', donationId)
        .maybeSingle()

      if (existing && existing.payment_status !== 'completed') {
        if (
          amountTotal > 0 &&
          amountTotal !== existing.amount_cents
        ) {
          console.warn(
            'Stripe donation amount mismatch',
            donationId,
            amountTotal,
            existing.amount_cents,
          )
        }
        await supabase
          .from('donations')
          .update({
            payment_status: 'completed',
            provider_reference: session.id,
            ...(amountTotal > 0 ? { amount_cents: amountTotal } : {}),
          })
          .eq('id', donationId)

        const designation = existing.designation as DonationDesignation
        const purposeLine = purposeLineFromNormalized({
          designation,
          programTitleSnapshot:
            existing.program_title_snapshot as string | null,
          programSlug: existing.program_slug as string | null,
          purposeNote: existing.purpose_note as string | null,
        })
        const cents =
          amountTotal > 0 ? amountTotal : (existing.amount_cents as number)
        const to = (existing.donor_email as string) || email
        if (to) {
          const sent = await sendResendEmail(
            to,
            `Thank you for your gift — ${SITE_NAME}`,
            formatDonationReceiptText({
              amountLabel: amountUsdLabel(cents),
              purposeLine,
              donorName: existing.donor_name as string | null,
            }),
          )
          if (sent) {
            await supabase
              .from('donations')
              .update({ receipt_sent_at: new Date().toISOString() })
              .eq('id', donationId)
          }
        }
      }
    } else if (session.metadata?.applicationId && supabase) {
      const applicationId = session.metadata.applicationId
      const programSlug = session.metadata.programSlug
      const amountTotal = session.amount_total

      await supabase
        .from('applications')
        .update({
          payment_status: 'registration_paid',
          ...(amountTotal != null && amountTotal > 0
            ? { registration_amount_cents: amountTotal }
            : {}),
          stripe_customer_id:
            typeof session.customer === 'string'
              ? session.customer
              : session.customer?.id ?? null,
        })
        .eq('id', applicationId)

      if (email && applicationId) {
        await sendResendEmail(
          email,
          `Payment received — ${SITE_NAME}`,
          `Thank you. We received your registration payment for ${programSlug || 'your program'}. Our team will confirm placement within a few business days.`,
        )
      }
    }
  }

  if (event.type === 'payment_intent.payment_failed') {
    const pi = event.data.object as Stripe.PaymentIntent
    const applicationId = pi.metadata?.applicationId
    if (supabase && applicationId) {
      await supabase
        .from('applications')
        .update({ payment_status: 'failed' })
        .eq('id', applicationId)
    }
  }

  res.json({ received: true })
}
