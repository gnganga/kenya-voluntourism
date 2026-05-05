import type { SupabaseClient } from '@supabase/supabase-js'
import {
  buildStayPricing,
  inclusiveBillableDays,
  type StayPricingLine,
} from '../../shared/stayPricing'

export type NormalizedApplication = {
  programSlug: string
  programTitle: string | null
  stripePriceId: string | null
  stayStartDate: string
  stayEndDate: string
  stayBillableDays: number
  stayFeeCents: number
  stayPricingLines: StayPricingLine[]
  /** Total charged at checkout (= stay fee for this pricing model). */
  registrationAmountCents: number
  currency: string
  email: string
  firstName: string
  lastName: string
  phone: string | null
  startPreference: string | null
  notes: string | null
}

export async function normalizeApplicationBody(
  body: Record<string, unknown>,
  supabase: SupabaseClient | null,
): Promise<
  { ok: true; value: NormalizedApplication } | { ok: false; error: string }
> {
  const programSlug = String(body.programSlug || '').trim().toLowerCase()
  const email = String(body.email || '').trim().toLowerCase()
  const firstName = String(body.firstName || '').trim()
  const lastName = String(body.lastName || '').trim()
  const phone = String(body.phone || '').trim() || null
  const notes = String(body.notes || '').trim() || null

  const stayStartDate = String(body.stayStartDate || body.stay_start_date || '').trim()
  const stayEndDate = String(body.stayEndDate || body.stay_end_date || '').trim()

  if (!programSlug || !email || !email.includes('@')) {
    return { ok: false, error: 'Program and a valid email are required.' }
  }
  if (!firstName || !lastName) {
    return { ok: false, error: 'First and last name are required.' }
  }
  if (!stayStartDate || !stayEndDate) {
    return { ok: false, error: 'Choose your arrival date and departure date.' }
  }

  if (!supabase) {
    return { ok: false, error: 'Server misconfigured.' }
  }

  const { data: prog, error } = await supabase
    .from('programs')
    .select(
      'slug, title, stripe_price_id, duration_min_weeks, duration_max_weeks',
    )
    .eq('slug', programSlug)
    .eq('published', true)
    .maybeSingle()

  if (error || !prog) {
    return { ok: false, error: 'Program not found or not available.' }
  }

  const minWeeks = Number(prog.duration_min_weeks) || 1
  const maxWeeks = Number(prog.duration_max_weeks) || minWeeks
  const minDays = Math.max(1, minWeeks * 7)
  const maxDays = Math.max(minDays, maxWeeks * 7)

  const billable = inclusiveBillableDays(stayStartDate, stayEndDate)
  if (billable == null) {
    return {
      ok: false,
      error: 'Use valid dates (YYYY-MM-DD). Departure must be on or after arrival.',
    }
  }

  if (billable < minDays) {
    return {
      ok: false,
      error: `This program requires at least ${minWeeks} week(s) (~${minDays} days). Extend your departure date.`,
    }
  }
  if (billable > maxDays) {
    return {
      ok: false,
      error: `This program allows at most ${maxWeeks} week(s) (~${maxDays} days). Shorten your stay or contact us.`,
    }
  }

  const pricing = buildStayPricing(billable)
  if (!pricing || pricing.totalCents < 50) {
    return { ok: false, error: 'Could not calculate stay total. Try different dates.' }
  }

  /** Stay fees are fixed in USD ($50 transfer days, $30 program days). */
  const currency = 'USD'

  const startPreference = `${stayStartDate} → ${stayEndDate} (${billable} days)`

  return {
    ok: true,
    value: {
      programSlug: prog.slug as string,
      programTitle: (prog.title as string) ?? null,
      stripePriceId: (prog.stripe_price_id as string | null) ?? null,
      stayStartDate,
      stayEndDate,
      stayBillableDays: billable,
      stayFeeCents: pricing.totalCents,
      stayPricingLines: pricing.lines,
      registrationAmountCents: pricing.totalCents,
      currency: currency || 'USD',
      email,
      firstName: firstName.slice(0, 80),
      lastName: lastName.slice(0, 80),
      phone: phone ? phone.slice(0, 40) : null,
      startPreference,
      notes: notes ? notes.slice(0, 4000) : null,
    },
  }
}
