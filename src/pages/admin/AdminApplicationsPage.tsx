import { useState } from 'react'
import { useLoaderData, useRevalidator } from 'react-router-dom'
import { formatCentsUsd } from '../../../shared/stayPricing'
import { getSupabaseBrowser } from '../../lib/supabase'
import type { ApplicationRecord } from '../../types/content'

type Row = {
  id: string
  created_at: string
  program_slug: string
  program_title: string | null
  email: string
  first_name: string
  last_name: string
  phone: string | null
  start_preference: string | null
  notes: string | null
  stay_start_date: string | null
  stay_end_date: string | null
  stay_billable_days: number | null
  stay_fee_cents: number | null
  stay_pricing_breakdown: unknown | null
  payment_status: string
  registration_amount_cents: number | null
  currency: string
  payment_provider: string
  stripe_checkout_session_id: string | null
  paypal_order_id: string | null
}

function mapRow(r: Row): ApplicationRecord {
  const raw = r.stay_pricing_breakdown
  const stayPricingBreakdown = Array.isArray(raw)
    ? (raw as ApplicationRecord['stayPricingBreakdown'])
    : null
  return {
    id: r.id,
    createdAt: r.created_at,
    programSlug: r.program_slug,
    programTitle: r.program_title,
    email: r.email,
    firstName: r.first_name,
    lastName: r.last_name,
    phone: r.phone,
    startPreference: r.start_preference,
    notes: r.notes,
    stayStartDate: r.stay_start_date,
    stayEndDate: r.stay_end_date,
    stayBillableDays: r.stay_billable_days,
    stayFeeCents: r.stay_fee_cents,
    stayPricingBreakdown,
    paymentStatus: r.payment_status,
    registrationAmountCents: r.registration_amount_cents,
    currency: r.currency,
    paymentProvider: r.payment_provider,
    stripeCheckoutSessionId: r.stripe_checkout_session_id,
    paypalOrderId: r.paypal_order_id,
  }
}

export async function adminApplicationsLoader(): Promise<{
  applications: ApplicationRecord[]
}> {
  const sb = getSupabaseBrowser()
  if (!sb) return { applications: [] }
  const { data, error } = await sb
    .from('applications')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200)
  if (error || !data) return { applications: [] }
  return { applications: (data as Row[]).map(mapRow) }
}

function formatMoney(cents: number | null, currency: string): string {
  if (cents == null) return '—'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || 'USD',
  }).format(cents / 100)
}

function statusLabel(s: string): string {
  if (s === 'registration_paid') return 'Paid'
  if (s === 'pending') return 'Pending'
  if (s === 'failed') return 'Failed'
  if (s === 'refunded') return 'Refunded'
  return s
}

export function AdminApplicationsPage() {
  const { applications: initial } = useLoaderData() as {
    applications: ApplicationRecord[]
  }
  const revalidator = useRevalidator()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [emailDraft, setEmailDraft] = useState('')
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function saveEmail(id: string) {
    const email = emailDraft.trim().toLowerCase()
    if (!email || !email.includes('@')) {
      setError('Enter a valid email.')
      return
    }
    const sb = getSupabaseBrowser()
    if (!sb) return
    setBusyId(id)
    setError(null)
    const { error: upErr } = await sb
      .from('applications')
      .update({ email })
      .eq('id', id)
    setBusyId(null)
    if (upErr) {
      setError(upErr.message)
      return
    }
    setEditingId(null)
    revalidator.revalidate()
  }

  return (
    <div className="admin-page">
      <h1 className="admin-h1">Applications</h1>
      <p className="admin-login-hint">
        Registration payments and applicant details. Edit email if the
        applicant mistyped it — they will not automatically receive a new
        message until you contact them.
      </p>
      {error ? (
        <p className="banner banner-error" role="alert">
          {error}
        </p>
      ) : null}
      <ul className="admin-donation-list">
        {initial.map((a) => (
          <li key={a.id} className="admin-donation-card">
            <div className="admin-donation-head">
              <strong>
                {a.firstName} {a.lastName}
              </strong>
              <span className="admin-donation-status">
                {statusLabel(a.paymentStatus)}
              </span>
              <span className="muted">
                {new Date(a.createdAt).toLocaleString()}
              </span>
            </div>
            <p className="admin-donation-purpose">
              <strong>Program:</strong>{' '}
              {a.programTitle || a.programSlug}
            </p>
            <p className="admin-donation-meta">
              <strong>Registration fee:</strong>{' '}
              {formatMoney(a.registrationAmountCents, a.currency)}
              {' · '}
              <strong>Via:</strong> {a.paymentProvider}
              {a.stripeCheckoutSessionId
                ? ` · Stripe ${a.stripeCheckoutSessionId.slice(0, 14)}…`
                : null}
              {a.paypalOrderId ? ` · PayPal ${a.paypalOrderId.slice(0, 14)}…` : null}
            </p>
            {a.stayStartDate && a.stayEndDate ? (
              <p className="admin-donation-meta">
                <strong>Stay:</strong> {a.stayStartDate} → {a.stayEndDate}
                {a.stayBillableDays != null
                  ? ` (${a.stayBillableDays} days)`
                  : null}
                {a.stayFeeCents != null
                  ? ` · stay fee ${formatCentsUsd(a.stayFeeCents)}`
                  : null}
              </p>
            ) : a.startPreference ? (
              <p className="admin-donation-meta">
                <strong>Start preference:</strong> {a.startPreference}
              </p>
            ) : null}
            {a.stayPricingBreakdown && a.stayPricingBreakdown.length > 0 ? (
              <ul
                className="admin-donation-meta"
                style={{
                  margin: '0.35rem 0 0',
                  paddingLeft: '1.15rem',
                  fontSize: '0.88rem',
                }}
              >
                {a.stayPricingBreakdown.map((line) => (
                  <li key={`${line.kind}-${line.dayNumber ?? line.label}`}>
                    {line.label}: {formatCentsUsd(line.cents)}
                  </li>
                ))}
              </ul>
            ) : null}
            {a.phone ? (
              <p className="admin-donation-meta">
                <strong>Phone:</strong> {a.phone}
              </p>
            ) : null}
            {a.notes ? (
              <p className="admin-comment-body" style={{ marginTop: '0.35rem' }}>
                {a.notes}
              </p>
            ) : null}
            {editingId === a.id ? (
              <div className="admin-donation-email-edit">
                <input
                  type="email"
                  className="donate-input"
                  value={emailDraft}
                  onChange={(e) => setEmailDraft(e.target.value)}
                  aria-label="Applicant email"
                />
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={busyId === a.id}
                  onClick={() => saveEmail(a.id)}
                >
                  Save email
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={busyId === a.id}
                  onClick={() => setEditingId(null)}
                >
                  Cancel
                </button>
              </div>
            ) : (
              <div className="admin-donation-email-row">
                <span>{a.email}</span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setEditingId(a.id)
                    setEmailDraft(a.email)
                    setError(null)
                  }}
                >
                  Edit email
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
      {initial.length === 0 ? (
        <p className="admin-empty">No applications yet.</p>
      ) : null}
    </div>
  )
}
