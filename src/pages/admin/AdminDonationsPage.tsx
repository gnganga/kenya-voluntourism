import { useState } from 'react'
import { useLoaderData, useRevalidator } from 'react-router-dom'
import { getSupabaseBrowser } from '../../lib/supabase'
import type { DonationRecord } from '../../types/content'

type Row = {
  id: string
  created_at: string
  donor_email: string
  donor_name: string | null
  amount_cents: number
  currency: string
  designation: string
  program_slug: string | null
  program_title_snapshot: string | null
  purpose_note: string | null
  payment_provider: string
  provider_reference: string | null
  payment_status: string
  receipt_sent_at: string | null
}

function mapRow(r: Row): DonationRecord {
  return {
    id: r.id,
    createdAt: r.created_at,
    donorEmail: r.donor_email,
    donorName: r.donor_name,
    amountCents: r.amount_cents,
    currency: r.currency,
    designation: r.designation,
    programSlug: r.program_slug,
    programTitleSnapshot: r.program_title_snapshot,
    purposeNote: r.purpose_note,
    paymentProvider: r.payment_provider,
    providerReference: r.provider_reference,
    paymentStatus: r.payment_status,
    receiptSentAt: r.receipt_sent_at,
  }
}

export async function adminDonationsLoader(): Promise<{
  donations: DonationRecord[]
}> {
  const sb = getSupabaseBrowser()
  if (!sb) return { donations: [] }
  const { data, error } = await sb
    .from('donations')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200)
  if (error || !data) return { donations: [] }
  return { donations: (data as Row[]).map(mapRow) }
}

function purposeLabel(d: DonationRecord): string {
  if (d.designation === 'general') return 'General fund'
  if (d.designation === 'program') {
    return d.programTitleSnapshot || d.programSlug || 'Program'
  }
  return d.purposeNote || 'Custom'
}

function formatMoney(cents: number, currency: string): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || 'USD',
  }).format(cents / 100)
}

export function AdminDonationsPage() {
  const { donations: initial } = useLoaderData() as {
    donations: DonationRecord[]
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
      .from('donations')
      .update({ donor_email: email })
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
      <h1 className="admin-h1">Donations</h1>
      <p className="admin-login-hint">
        Completed gifts appear here with amount, purpose, and donor email.
        Update an email if the donor mistyped it — receipts already sent are
        not re-mailed automatically.
      </p>
      {error ? (
        <p className="banner banner-error" role="alert">
          {error}
        </p>
      ) : null}
      <ul className="admin-donation-list">
        {initial.map((d) => (
          <li key={d.id} className="admin-donation-card">
            <div className="admin-donation-head">
              <strong>{formatMoney(d.amountCents, d.currency)}</strong>
              <span className="admin-donation-status">{d.paymentStatus}</span>
              <span className="muted">
                {new Date(d.createdAt).toLocaleString()}
              </span>
            </div>
            <p className="admin-donation-purpose">
              <strong>Purpose:</strong> {purposeLabel(d)}
            </p>
            <p className="admin-donation-meta">
              <strong>Via:</strong> {d.paymentProvider}
              {d.providerReference
                ? ` · ref ${d.providerReference.slice(0, 24)}…`
                : null}
            </p>
            {d.receiptSentAt ? (
              <p className="muted admin-donation-receipt">
                Receipt sent {new Date(d.receiptSentAt).toLocaleString()}
              </p>
            ) : (
              <p className="muted admin-donation-receipt">No receipt logged</p>
            )}
            {d.donorName ? (
              <p className="admin-donation-name">{d.donorName}</p>
            ) : null}
            {editingId === d.id ? (
              <div className="admin-donation-email-edit">
                <input
                  type="email"
                  className="donate-input"
                  value={emailDraft}
                  onChange={(e) => setEmailDraft(e.target.value)}
                  aria-label="Donor email"
                />
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={busyId === d.id}
                  onClick={() => saveEmail(d.id)}
                >
                  Save email
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={busyId === d.id}
                  onClick={() => setEditingId(null)}
                >
                  Cancel
                </button>
              </div>
            ) : (
              <div className="admin-donation-email-row">
                <span>{d.donorEmail}</span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setEditingId(d.id)
                    setEmailDraft(d.donorEmail)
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
        <p className="admin-empty">No donations recorded yet.</p>
      ) : null}
    </div>
  )
}
