import type { SupabaseClient } from '@supabase/supabase-js'

export type DonationDesignation = 'general' | 'program' | 'custom'

export type NormalizedDonation = {
  amountCents: number
  email: string
  donorName: string | null
  designation: DonationDesignation
  programSlug: string | null
  programTitleSnapshot: string | null
  purposeNote: string | null
  purposeSummary: string
}

const MIN_CENTS = 500 // $5
const MAX_CENTS = 500_000 // $5,000 cap per transaction (adjust in code if needed)

export async function normalizeDonationBody(
  body: Record<string, unknown>,
  supabase: SupabaseClient | null,
): Promise<{ ok: true; value: NormalizedDonation } | { ok: false; error: string }> {
  const email = String(body.email || '')
    .trim()
    .toLowerCase()
  if (!email || !email.includes('@')) {
    return { ok: false, error: 'Valid email is required.' }
  }

  const donorNameRaw = String(body.donorName || body.donor_name || '').trim()
  const donorName = donorNameRaw.length ? donorNameRaw.slice(0, 120) : null

  const amountCents = Number(body.amountCents)
  if (
    !Number.isFinite(amountCents) ||
    amountCents < MIN_CENTS ||
    amountCents > MAX_CENTS
  ) {
    return {
      ok: false,
      error: `Amount must be between $${MIN_CENTS / 100} and $${MAX_CENTS / 100}.`,
    }
  }

  const designation = String(body.designation || 'general').trim() as DonationDesignation
  if (!['general', 'program', 'custom'].includes(designation)) {
    return { ok: false, error: 'Invalid designation.' }
  }

  let programSlug: string | null = null
  let programTitleSnapshot: string | null = null
  let purposeNote: string | null = null

  if (designation === 'program') {
    const slug = String(body.programSlug || '').trim().toLowerCase()
    if (!slug) {
      return { ok: false, error: 'Please choose a program.' }
    }
    if (supabase) {
      const { data: prog } = await supabase
        .from('programs')
        .select('slug, title')
        .eq('slug', slug)
        .eq('published', true)
        .maybeSingle()
      if (!prog) {
        return { ok: false, error: 'Program not found or not published.' }
      }
      programSlug = prog.slug as string
      programTitleSnapshot = (prog.title as string) ?? slug
    } else {
      programSlug = slug
      programTitleSnapshot = slug
    }
  }

  if (designation === 'custom') {
    const note = String(body.purposeNote || body.purpose_note || '').trim()
    if (note.length < 3) {
      return {
        ok: false,
        error: 'Please describe how you would like your gift used (at least a few words).',
      }
    }
    purposeNote = note.slice(0, 2000)
  }

  const purposeSummary = purposeLineFromNormalized({
    designation,
    programTitleSnapshot,
    programSlug,
    purposeNote,
  })

  return {
    ok: true,
    value: {
      amountCents,
      email,
      donorName,
      designation,
      programSlug,
      programTitleSnapshot,
      purposeNote,
      purposeSummary,
    },
  }
}

export function purposeLineFromNormalized(p: {
  designation: DonationDesignation
  programTitleSnapshot: string | null
  programSlug: string | null
  purposeNote: string | null
}): string {
  if (p.designation === 'general') return 'General fund — greatest need'
  if (p.designation === 'program' && p.programTitleSnapshot) {
    return `Program: ${p.programTitleSnapshot}`
  }
  if (p.designation === 'custom' && p.purposeNote) {
    return `Directed gift: ${p.purposeNote}`
  }
  return 'Donation'
}

export function amountUsdLabel(cents: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(cents / 100)
}
