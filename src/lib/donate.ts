/** Stripe Payment Link, fundraising URL, or similar — set in `.env.local`. */
export function getDonateUrl(): string {
  return String(import.meta.env.VITE_DONATE_URL || '').trim()
}
