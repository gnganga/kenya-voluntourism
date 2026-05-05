import { PayPalButtons, PayPalScriptProvider } from '@paypal/react-paypal-js'
import { CreditCard, Gift, Mail, Shield } from 'lucide-react'
import { useCallback, useMemo, useState, type FormEvent } from 'react'
import {
  Link,
  useLoaderData,
  useSearchParams,
} from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { PayPalMark, StripeMark } from '../components/PaymentBrandIcons'
import { PageSeo } from '../components/PageSeo'
import { brandImagery } from '../lib/brandImagery'
import { fetchProgramsForDestination } from '../lib/content'
import { apiBase } from '../lib/env'
import type { Program } from '../types/content'

const PRESET_DOLLARS = [25, 50, 100, 250] as const

export async function donateLoader(): Promise<{ programs: Program[] }> {
  const programs = await fetchProgramsForDestination('kenya')
  return { programs }
}

type Designation = 'general' | 'program' | 'custom'

type PayPalBlockProps = {
  disabled: boolean
  getPayload: () => Record<string, unknown>
  onError: (message: string) => void
}

function PayPalDonateBlock({ disabled, getPayload, onError }: PayPalBlockProps) {
  return (
    <div className="donate-paypal-wrap">
      <PayPalButtons
        disabled={disabled}
        style={{ layout: 'vertical', shape: 'rect', label: 'pay' }}
        createOrder={async () => {
          const res = await fetch(
            `${apiBase || ''}/api/create-paypal-donation-order`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(getPayload()),
            },
          )
          const data = (await res.json()) as { orderId?: string; error?: string }
          if (!res.ok || !data.orderId) {
            const msg = data.error || 'Could not start PayPal checkout.'
            onError(msg)
            throw new Error(msg)
          }
          return data.orderId
        }}
        onApprove={async (data) => {
          const res = await fetch(
            `${apiBase || ''}/api/capture-paypal-donation-order`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ orderId: data.orderID }),
            },
          )
          const body = (await res.json()) as { ok?: boolean; error?: string }
          if (!res.ok || !body.ok) {
            onError(body.error || 'Payment could not be completed.')
            return
          }
          window.location.href = '/donate/success?provider=paypal'
        }}
        onError={(err) => {
          console.error(err)
          onError('PayPal encountered an error. Try again or use card checkout.')
        }}
      />
    </div>
  )
}

export function DonatePage() {
  const { programs } = useLoaderData() as { programs: Program[] }
  const [sp] = useSearchParams()
  const canceled = sp.get('canceled')

  const [designation, setDesignation] = useState<Designation>('general')
  const [programSlug, setProgramSlug] = useState('')
  const [customPurpose, setCustomPurpose] = useState('')
  const [presetIdx, setPresetIdx] = useState(1)
  const [customDollars, setCustomDollars] = useState('')
  const [useCustomAmount, setUseCustomAmount] = useState(false)
  const [email, setEmail] = useState('')
  const [donorName, setDonorName] = useState('')
  const [payMethod, setPayMethod] = useState<'stripe' | 'paypal'>('stripe')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const paypalClientId = import.meta.env.VITE_PAYPAL_CLIENT_ID?.trim() || ''

  const amountCents = useMemo(() => {
    if (useCustomAmount) {
      const n = parseFloat(customDollars)
      if (!Number.isFinite(n) || n <= 0) return 0
      return Math.round(n * 100)
    }
    return Math.round(PRESET_DOLLARS[presetIdx] * 100)
  }, [useCustomAmount, customDollars, presetIdx])

  const buildPayload = useCallback(() => {
    return {
      amountCents,
      email: email.trim().toLowerCase(),
      donorName: donorName.trim() || undefined,
      designation,
      programSlug:
        designation === 'program' ? programSlug.trim() : undefined,
      purposeNote:
        designation === 'custom' ? customPurpose.trim() : undefined,
    }
  }, [
    amountCents,
    email,
    donorName,
    designation,
    programSlug,
    customPurpose,
  ])

  function validate(): string | null {
    if (!email.trim() || !email.includes('@')) {
      return 'Please enter a valid email so we can send your receipt.'
    }
    if (amountCents < 500 || amountCents > 500_000) {
      return 'Choose an amount between $5 and $5,000.'
    }
    if (designation === 'program' && !programSlug.trim()) {
      return 'Select which program you would like to support.'
    }
    if (designation === 'custom' && customPurpose.trim().length < 3) {
      return 'Tell us in a few words how you would like your gift used.'
    }
    return null
  }

  async function onStripeSubmit(e: FormEvent) {
    e.preventDefault()
    if (payMethod !== 'stripe') return
    setError(null)
    const v = validate()
    if (v) {
      setError(v)
      return
    }
    setBusy(true)
    try {
      const res = await fetch(`${apiBase || ''}/api/create-donation-checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildPayload()),
      })
      const data = (await res.json()) as { url?: string; error?: string }
      if (!res.ok || !data.url) {
        setError(data.error || 'Checkout could not start.')
        setBusy(false)
        return
      }
      window.location.href = data.url
    } catch {
      setError('Network error. Check your connection and try again.')
      setBusy(false)
    }
  }

  const formInvalid = Boolean(validate())
  const paypalDisabled = formInvalid || busy

  return (
    <>
      <PageSeo
        title="Donate · Support community impact in Kenya"
        description="Make a secure gift by card or PayPal. Choose the general fund, a volunteer program, or tell us how to direct your donation."
        path="/donate"
      />

      <PageHero
        visual="donate"
        imageUrl={brandImagery.donateHero}
        imageAlt={brandImagery.donateHeroAlt}
        eyebrow="Impact beyond fees"
        title="Invest in community-led change"
        lead="Donations fund materials, safeguarding, local facilitators, and resilience grants—separate from volunteer program fees. Secure checkout via Stripe or PayPal."
      />

      <div className="layout-container">
      <section className="page-section donate-flow">
        {canceled ? (
          <p className="banner banner-error" role="status">
            Checkout was cancelled. Your card was not charged. You can adjust
            your gift and try again.
          </p>
        ) : null}

        <ul
          className="donate-trust-strip donate-trust-items"
          aria-label="Donation checkout reassurance"
        >
          <li>
            <Shield size={16} strokeWidth={2.25} aria-hidden />
            <span>256-bit encryption</span>
          </li>
          <li>
            <CreditCard size={16} strokeWidth={2.25} aria-hidden />
            <span>Stripe &amp; PayPal</span>
          </li>
          <li>
            <Mail size={16} strokeWidth={2.25} aria-hidden />
            <span>Tax receipt via email</span>
          </li>
        </ul>

        <div className="donate-form-panel">
          <h2 className="donate-form-title">Make a gift</h2>
          <p className="donate-form-lead">
            Required fields are marked. We never sell donor data — see our{' '}
            <Link to="/legal/privacy">privacy policy</Link>.
          </p>

          <form onSubmit={onStripeSubmit} noValidate>
            <fieldset className="donate-field" style={{ border: 'none', padding: 0, margin: 0 }}>
              <legend className="donate-field-label">Direct your gift</legend>
              <div className="donate-segment">
                <label>
                  <input
                    type="radio"
                    name="designation"
                    checked={designation === 'general'}
                    onChange={() => setDesignation('general')}
                  />
                  <span>General fund — greatest need</span>
                </label>
                <label>
                  <input
                    type="radio"
                    name="designation"
                    checked={designation === 'program'}
                    onChange={() => setDesignation('program')}
                  />
                  <span>Specific program</span>
                </label>
                <label>
                  <input
                    type="radio"
                    name="designation"
                    checked={designation === 'custom'}
                    onChange={() => setDesignation('custom')}
                  />
                  <span>Describe how to use it</span>
                </label>
              </div>

              {designation === 'program' ? (
                <div className="donate-field">
                  <label className="donate-field-label" htmlFor="donate-program">
                    Program
                  </label>
                  <select
                    id="donate-program"
                    className="donate-input"
                    value={programSlug}
                    onChange={(e) => setProgramSlug(e.target.value)}
                    required
                  >
                    <option value="">Select a program…</option>
                    {programs.map((p) => (
                      <option key={p.id} value={p.slug}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}

              {designation === 'custom' ? (
                <div className="donate-field">
                  <label className="donate-field-label" htmlFor="donate-purpose">
                    Your direction
                  </label>
                  <textarea
                    id="donate-purpose"
                    className="donate-input donate-textarea"
                    value={customPurpose}
                    onChange={(e) => setCustomPurpose(e.target.value)}
                    placeholder="e.g. School supplies in Nairobi partner schools, safeguarding training, emergency transport…"
                    maxLength={2000}
                  />
                </div>
              ) : null}
            </fieldset>

            <fieldset className="donate-field" style={{ border: 'none', padding: 0, margin: 0 }}>
              <legend className="donate-field-label">Amount (USD)</legend>
              <div className="donate-amount-grid">
                {PRESET_DOLLARS.map((d, i) => (
                  <button
                    key={d}
                    type="button"
                    className={`donate-amount-btn${!useCustomAmount && presetIdx === i ? ' is-active' : ''}`}
                    onClick={() => {
                      setUseCustomAmount(false)
                      setPresetIdx(i)
                    }}
                  >
                    ${d}
                  </button>
                ))}
              </div>
              <div className="donate-custom-amount">
                <label className="donate-field-label" htmlFor="donate-custom-amt">
                  Other amount
                </label>
                <input
                  id="donate-custom-amt"
                  type="number"
                  min={5}
                  max={5000}
                  step="1"
                  inputMode="decimal"
                  placeholder="e.g. 75"
                  value={customDollars}
                  onChange={(e) => {
                    setCustomDollars(e.target.value)
                    setUseCustomAmount(true)
                  }}
                />
              </div>
            </fieldset>

            <div className="donate-field">
              <label className="donate-field-label" htmlFor="donate-email">
                Email (for receipt) <span aria-hidden>*</span>
              </label>
              <input
                id="donate-email"
                type="email"
                autoComplete="email"
                className="donate-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="donate-field">
              <label className="donate-field-label" htmlFor="donate-name">
                Name on receipt <span className="muted">(optional)</span>
              </label>
              <input
                id="donate-name"
                type="text"
                autoComplete="name"
                className="donate-input"
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
                maxLength={120}
              />
            </div>

            <div className="donate-pay-methods">
              <div
                className={`donate-pay-card${payMethod === 'stripe' ? ' is-selected' : ''}`}
              >
                <h3 className="donate-pay-card-title">
                  <StripeMark className="donate-pay-brand-svg donate-pay-brand-svg--stripe" />
                  <span>Card checkout</span>
                </h3>
                <p>Visa, Mastercard, Amex, and more — processed securely by Stripe.</p>
                <button
                  type="button"
                  className={`btn btn-primary btn-block${payMethod === 'stripe' ? '' : ' btn-secondary'}`}
                  onClick={() => setPayMethod('stripe')}
                >
                  Pay with card
                </button>
                {payMethod === 'stripe' ? (
                  <button
                    type="submit"
                    className="btn btn-primary btn-block"
                    style={{ marginTop: '0.5rem' }}
                    disabled={busy}
                  >
                    {busy ? 'Redirecting…' : 'Continue to secure checkout'}
                  </button>
                ) : null}
              </div>

              <div
                className={`donate-pay-card${payMethod === 'paypal' ? ' is-selected' : ''}`}
              >
                <h3 className="donate-pay-card-title">
                  <PayPalMark className="donate-pay-brand-svg donate-pay-brand-svg--paypal" />
                  <span>PayPal</span>
                </h3>
                <p>Use your PayPal balance or linked card.</p>
                <button
                  type="button"
                  className={`btn btn-secondary btn-block${payMethod === 'paypal' ? ' btn-primary' : ''}`}
                  onClick={() => setPayMethod('paypal')}
                  disabled={!paypalClientId}
                >
                  Pay with PayPal
                </button>
                {!paypalClientId ? (
                  <p className="muted" style={{ fontSize: '0.82rem', marginTop: '0.5rem' }}>
                    PayPal is not configured on this deployment. Use card
                    checkout or ask the site owner to add{' '}
                    <code className="inline-code">VITE_PAYPAL_CLIENT_ID</code> and
                    server keys.
                  </p>
                ) : null}
              </div>
            </div>

            {error ? (
              <p className="banner banner-error" role="alert">
                {error}
              </p>
            ) : null}
          </form>

          {paypalClientId && payMethod === 'paypal' ? (
            <PayPalScriptProvider
              options={{
                clientId: paypalClientId,
                currency: 'USD',
                intent: 'capture',
              }}
            >
              <PayPalDonateBlock
                disabled={paypalDisabled}
                getPayload={buildPayload}
                onError={(msg) => setError(msg)}
              />
            </PayPalScriptProvider>
          ) : null}
        </div>

        <aside className="donate-aside">
          <h2 className="donate-aside-title">
            <Gift size={22} strokeWidth={2} aria-hidden />
            Where gifts go
          </h2>
          <ul>
            <li>Learning materials and classroom resources for partner schools</li>
            <li>Child-protection training and safer recruitment</li>
            <li>Stipends and transport for local co-facilitators</li>
            <li>Small resilience grants for families in partner communities</li>
          </ul>
          <p className="muted" style={{ fontSize: '0.88rem', marginTop: '0.75rem' }}>
            Acacia Abroad is not a substitute for legal or tax advice;
            consult your adviser for deductibility where applicable.
          </p>
        </aside>
      </section>
      </div>
    </>
  )
}
