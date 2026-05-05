/**
 * In-country stay pricing (USD cents): first & last calendar day include airport
 * transfer ($50 each); all days in between are standard program days ($30/day).
 * Same-day arrival+departure is treated as both transfer days ($100 total).
 */

export const AIRPORT_DAY_CENTS = 5000
export const STANDARD_DAY_CENTS = 3000

export type StayPricingLine = {
  kind: 'airport_first' | 'standard' | 'airport_last' | 'same_day'
  label: string
  cents: number
  dayNumber?: number
}

const YMD = /^\d{4}-\d{2}-\d{2}$/

export function parseYmdUtcNoon(ymd: string): Date | null {
  if (!YMD.test(ymd)) return null
  const [y, mo, d] = ymd.split('-').map(Number)
  if (![y, mo, d].every((n) => Number.isFinite(n))) return null
  const ms = Date.UTC(y, mo - 1, d, 12, 0, 0, 0)
  const dt = new Date(ms)
  return Number.isNaN(dt.getTime()) ? null : dt
}

/** Inclusive calendar days from start through end (both dates count). */
export function inclusiveBillableDays(
  startYmd: string,
  endYmd: string,
): number | null {
  if (!YMD.test(startYmd) || !YMD.test(endYmd)) return null
  const [y1, m1, d1] = startYmd.split('-').map(Number)
  const [y2, m2, d2] = endYmd.split('-').map(Number)
  if (![y1, m1, d1, y2, m2, d2].every((n) => Number.isFinite(n))) return null
  const a = Date.UTC(y1, m1 - 1, d1)
  const b = Date.UTC(y2, m2 - 1, d2)
  if (b < a) return null
  return Math.round((b - a) / 86400000) + 1
}

export function buildStayPricing(billableDays: number): {
  totalCents: number
  lines: StayPricingLine[]
} | null {
  if (billableDays < 1 || !Number.isFinite(billableDays)) return null

  const lines: StayPricingLine[] = []

  if (billableDays === 1) {
    lines.push({
      kind: 'same_day',
      label: 'Arrival & departure (both airport transfer days)',
      cents: AIRPORT_DAY_CENTS * 2,
    })
    return { totalCents: AIRPORT_DAY_CENTS * 2, lines }
  }

  lines.push({
    kind: 'airport_first',
    label: 'First day (includes airport transfer)',
    cents: AIRPORT_DAY_CENTS,
    dayNumber: 1,
  })

  for (let d = 2; d <= billableDays - 1; d++) {
    lines.push({
      kind: 'standard',
      label: `Day ${d} (program day)`,
      cents: STANDARD_DAY_CENTS,
      dayNumber: d,
    })
  }

  lines.push({
    kind: 'airport_last',
    label: `Day ${billableDays} (includes airport transfer)`,
    cents: AIRPORT_DAY_CENTS,
    dayNumber: billableDays,
  })

  const totalCents = lines.reduce((s, x) => s + x.cents, 0)
  return { totalCents, lines }
}

export function formatCentsUsd(cents: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(cents / 100)
}

/** Human-readable calendar date for a YYYY-MM-DD pick (no timezone shift). */
export function formatYmdDisplay(
  ymd: string,
  locale?: Intl.LocalesArgument,
): string {
  const d = parseYmdUtcNoon(ymd)
  if (!d) return ymd
  return d.toLocaleDateString(locale, {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

/** Add whole calendar days to a YYYY-MM-DD (pure calendar math, no local TZ shift). */
export function addCalendarDaysUtc(
  ymd: string,
  deltaDays: number,
): string | null {
  if (!YMD.test(ymd) || !Number.isFinite(deltaDays)) return null
  const [y, mo, d] = ymd.split('-').map(Number)
  if (![y, mo, d].every((n) => Number.isFinite(n))) return null
  const ms = Date.UTC(y, mo - 1, d + deltaDays)
  const out = new Date(ms)
  if (Number.isNaN(out.getTime())) return null
  return out.toISOString().slice(0, 10)
}

export function todayYmdLocal(): string {
  const n = new Date()
  const y = n.getFullYear()
  const m = String(n.getMonth() + 1).padStart(2, '0')
  const day = String(n.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function stayPricingSummaryLines(
  startYmd: string,
  endYmd: string,
): string {
  const days = inclusiveBillableDays(startYmd, endYmd)
  if (days == null) return ''
  const p = buildStayPricing(days)
  if (!p) return ''
  return p.lines.map((l) => `${l.label}: ${formatCentsUsd(l.cents)}`).join('\n')
}
