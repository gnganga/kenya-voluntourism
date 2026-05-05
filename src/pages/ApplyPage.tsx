import { PayPalButtons, PayPalScriptProvider } from '@paypal/react-paypal-js'
import {
  CalendarDays,
  ClipboardList,
  CreditCard,
  Lock,
  Mail,
  MapPinned,
  Plane,
  Shield,
} from 'lucide-react'
import {
  useState,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  type FormEvent,
} from 'react'
import {
  Link,
  useLoaderData,
  useSearchParams,
} from 'react-router-dom'
import {
  addCalendarDaysUtc,
  buildStayPricing,
  formatCentsUsd,
  formatYmdDisplay,
  inclusiveBillableDays,
  todayYmdLocal,
} from '../../shared/stayPricing'
import { PageHero } from '../components/PageHero'
import { PayPalMark, StripeMark } from '../components/PaymentBrandIcons'
import { PageSeo } from '../components/PageSeo'
import { brandImagery } from '../lib/brandImagery'
import { fetchProgramBySlug, fetchProgramsForDestination } from '../lib/content'
import { apiBase } from '../lib/env'
import type { Program } from '../types/content'

export async function applyIndexLoader(): Promise<{
  program: null
  programs: Program[]
}> {
  const programs = await fetchProgramsForDestination('kenya')
  return { program: null, programs }
}

export async function applyLoader({
  params,
}: {
  params: { slug?: string }
}): Promise<{ program: Program | null; programs: Program[] }> {
  const programs = await fetchProgramsForDestination('kenya')
  const slug = params.slug
  const program = slug ? await fetchProgramBySlug(slug) : null
  return { program, programs }
}

function formatDurationWeeks(p: Program): string {
  const min = p.durationMinWeeks
  const max = p.durationMaxWeeks
  const minDays = min * 7
  const maxDays = max * 7
  if (min === max)
    return `${min} week${min === 1 ? '' : 's'} (~${minDays} days)`
  return `${min}–${max} weeks (~${minDays}–${maxDays} days)`
}

type PayPalApplyProps = {
  disabled: boolean
  getPayload: () => Record<string, unknown>
  onError: (message: string) => void
}

function PayPalApplicationButtons({
  disabled,
  getPayload,
  onError,
}: PayPalApplyProps) {
  return (
    <div className="apply-paypal-wrap">
      <PayPalButtons
        disabled={disabled}
        style={{ layout: 'vertical', shape: 'rect', label: 'pay' }}
        createOrder={async () => {
          const res = await fetch(
            `${apiBase || ''}/api/create-paypal-application-order`,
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
            `${apiBase || ''}/api/capture-paypal-application-order`,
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
          window.location.href = '/apply/success?provider=paypal'
        }}
        onError={(err) => {
          console.error(err)
          onError(
            'PayPal encountered an error. Try again or use card checkout.',
          )
        }}
      />
    </div>
  )
}

export function ApplyPage() {
  const { program: programFromRoute, programs } = useLoaderData() as {
    program: Program | null
    programs: Program[]
  }
  const [sp] = useSearchParams()
  const canceled = sp.get('canceled')
  const programHint = sp.get('program') || ''

  const lockedSlug = programFromRoute?.slug?.trim() || ''
  const [selectedSlug, setSelectedSlug] = useState(
    () => lockedSlug || programHint,
  )
  const programSlug = lockedSlug || selectedSlug.trim()

  /** Prefer list match; fall back to deep-linked program if slug matches (e.g. not in Kenya filter). */
  const selected =
    programs.find((p) => p.slug === programSlug) ??
    (programFromRoute?.slug === programSlug ? programFromRoute : undefined)

  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [stayStart, setStayStart] = useState('')
  const [stayEnd, setStayEnd] = useState('')
  const [notes, setNotes] = useState('')
  const [payMethod, setPayMethod] = useState<'stripe' | 'paypal'>('stripe')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const prevOpenSlug = useRef<string | null>(null)

  const today = todayYmdLocal()

  const { minEndYmd, maxEndYmd } = useMemo(() => {
    if (!selected || !stayStart)
      return { minEndYmd: null as string | null, maxEndYmd: null as string | null }
    const minW = Math.max(1, Number(selected.durationMinWeeks) || 1)
    const maxW = Math.max(minW, Number(selected.durationMaxWeeks) || minW)
    const minD = minW * 7
    const maxD = maxW * 7
    const minEnd = addCalendarDaysUtc(stayStart, minD - 1)
    const maxEnd = addCalendarDaysUtc(stayStart, maxD - 1)
    if (!minEnd || !maxEnd || minEnd > maxEnd) {
      return { minEndYmd: null, maxEndYmd: null }
    }
    return { minEndYmd: minEnd, maxEndYmd: maxEnd }
  }, [selected, stayStart])

  function clampDepartureToProgram(
    arrivalYmd: string,
    prog: Program,
    currentEnd: string,
  ): string {
    const minW = Math.max(1, Number(prog.durationMinWeeks) || 1)
    const maxW = Math.max(minW, Number(prog.durationMaxWeeks) || minW)
    const minEnd = addCalendarDaysUtc(arrivalYmd, minW * 7 - 1)
    const maxEnd = addCalendarDaysUtc(arrivalYmd, maxW * 7 - 1)
    if (!minEnd || !maxEnd || minEnd > maxEnd) return currentEnd
    if (!currentEnd) return currentEnd
    if (currentEnd < minEnd) return minEnd
    if (currentEnd > maxEnd) return maxEnd
    return currentEnd
  }

  function handleArrivalChange(ymd: string) {
    setStayStart(ymd)
    if (!ymd) {
      setStayEnd('')
      return
    }
    if (!selected) {
      setStayEnd((prev) => (prev && prev < ymd ? ymd : prev))
      return
    }
    setStayEnd((prev) => clampDepartureToProgram(ymd, selected, prev))
  }

  function handleProgramSlugChange(nextSlug: string) {
    const prev = (lockedSlug || selectedSlug).trim()
    const next = nextSlug.trim()
    setSelectedSlug(nextSlug)
    if (lockedSlug) return

    if (prev !== '' && next !== '' && next !== prev) {
      setStayStart('')
      setStayEnd('')
      return
    }

    const prog =
      programs.find((p) => p.slug === next) ??
      (programFromRoute?.slug === next ? programFromRoute : undefined)
    if (!prog || !stayStart) return
    setStayEnd((e) => clampDepartureToProgram(stayStart, prog, e))
  }

  /** When the locked /apply/:slug route changes, clear dates (dropdown uses handleProgramSlugChange). */
  useEffect(() => {
    if (!lockedSlug) {
      prevOpenSlug.current = null
      return
    }
    if (prevOpenSlug.current !== null && prevOpenSlug.current !== lockedSlug) {
      setStayStart('')
      setStayEnd('')
    }
    prevOpenSlug.current = lockedSlug
  }, [lockedSlug])

  const departureMinYmd =
    selected && minEndYmd && maxEndYmd && minEndYmd <= maxEndYmd
      ? minEndYmd
      : stayStart || today
  const departureMaxYmd =
    selected && minEndYmd && maxEndYmd && minEndYmd <= maxEndYmd
      ? maxEndYmd
      : undefined

  const stayPreview = useMemo(() => {
    if (!stayStart || !stayEnd || !selected) return null
    const days = inclusiveBillableDays(stayStart, stayEnd)
    if (days == null) {
      return {
        error: 'Use a valid departure on or after your arrival.',
      } as const
    }
    const minW = Math.max(1, Number(selected.durationMinWeeks) || 1)
    const maxW = Math.max(minW, Number(selected.durationMaxWeeks) || minW)
    const minD = minW * 7
    const maxD = maxW * 7
    if (days < minD) {
      return {
        error: `This program requires at least ${minD} calendar days in Kenya (your stay is ${days}).`,
      } as const
    }
    if (days > maxD) {
      return {
        error: `This program allows at most ${maxD} calendar days (your stay is ${days}).`,
      } as const
    }
    const pricing = buildStayPricing(days)
    if (!pricing) {
      return { error: 'Could not calculate your total. Try again.' } as const
    }
    return {
      days,
      nights: Math.max(0, days - 1),
      pricing,
    } as const
  }, [stayStart, stayEnd, selected])

  const paypalClientId = import.meta.env.VITE_PAYPAL_CLIENT_ID?.trim() || ''
  const paypalAvailable = Boolean(paypalClientId)

  const buildPayload = useCallback(() => {
    return {
      programSlug: programSlug.trim().toLowerCase(),
      email: email.trim().toLowerCase(),
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      phone: phone.trim() || undefined,
      stayStartDate: stayStart,
      stayEndDate: stayEnd,
      notes: notes.trim() || undefined,
    }
  }, [
    programSlug,
    email,
    firstName,
    lastName,
    phone,
    stayStart,
    stayEnd,
    notes,
  ])

  function validate(): string | null {
    if (!programSlug.trim()) {
      return 'Select the program you are applying for.'
    }
    if (!firstName.trim() || !lastName.trim()) {
      return 'Enter your first and last name.'
    }
    if (!email.trim() || !email.includes('@')) {
      return 'Enter a valid email — we will send confirmation there.'
    }
    if (!stayStart || !stayEnd) {
      return 'Choose your arrival date and departure date.'
    }
    if (!stayPreview || 'error' in stayPreview) {
      return stayPreview?.error ?? 'Check your travel dates.'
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
      const res = await fetch(`${apiBase || ''}/api/create-checkout-session`, {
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
      setError('Network error. Try again or use a different connection.')
      setBusy(false)
    }
  }

  const formInvalid = Boolean(validate())
  const paypalDisabled = formInvalid || busy

  const pathSuffix = programFromRoute
    ? `/apply/${programFromRoute.slug}`
    : '/apply'

  return (
    <>
      <PageSeo
        title={
          selected
            ? `Apply · ${selected.title}`
            : 'Apply · Kenya volunteer programs'
        }
        description="Choose your program, share your details, and pay the registration fee securely with card or PayPal."
        path={pathSuffix}
      />

      <PageHero
        visual="hub"
        imageUrl={brandImagery.kenyaHubHero}
        imageAlt={brandImagery.kenyaHubHeroAlt}
        eyebrow="Start your journey"
        title="Apply with confidence"
        lead="Select your placement, tell us about your dates, and complete the registration fee in one secure flow. Our team follows up by email with placement confirmation and pre-departure steps."
      />

      <div className="layout-container">
      <section className="page-section apply-flow">
        {canceled ? (
          <p className="banner banner-warn" role="status">
            Checkout was cancelled — nothing was charged. Adjust your details
            and try again.
          </p>
        ) : null}

        <ul
          className="apply-trust-strip apply-trust-items"
          aria-label="Checkout reassurance"
        >
          <li>
            <Shield size={16} strokeWidth={2.25} aria-hidden />
            <span>Secure payments</span>
          </li>
          <li>
            <CreditCard size={16} strokeWidth={2.25} aria-hidden />
            <span>Stripe &amp; PayPal</span>
          </li>
          <li>
            <Mail size={16} strokeWidth={2.25} aria-hidden />
            <span>Confirmation emailed to you</span>
          </li>
        </ul>

        <div className="apply-form-panel">
          <h2 className="apply-form-title">Application &amp; registration fee</h2>
          <p className="apply-form-lead">
            The fee holds your dates and starts coordination. Program balance
            (if any) is separate and sent after acceptance. Questions? See the{' '}
            <Link to="/faq">FAQ</Link>.
          </p>

          {selected ? (
            <div className="apply-program-summary">
              <div className="apply-program-summary-main">
                <ClipboardList
                  className="apply-program-summary-icon"
                  size={22}
                  strokeWidth={2}
                  aria-hidden
                />
                <div>
                  <strong>{selected.title}</strong>
                  {programFromRoute ? (
                    <span className="muted" style={{ display: 'block', fontSize: '0.85rem' }}>
                      From program page ·{' '}
                      <Link to="/apply">Change program</Link>
                    </span>
                  ) : null}
                </div>
              </div>
              <span className="apply-fee-badge">
                {stayPreview && !('error' in stayPreview)
                  ? `Total ${formatCentsUsd(stayPreview.pricing.totalCents)} USD`
                  : '$50 transfer days · $30 other days'}
              </span>
            </div>
          ) : null}

          <form onSubmit={onStripeSubmit} noValidate>
            <div className="apply-field">
              <label
                className="apply-field-label apply-field-label--icon"
                htmlFor="apply-program"
              >
                <ClipboardList size={16} strokeWidth={2.25} aria-hidden />
                Program <span aria-hidden>*</span>
              </label>
              <select
                id="apply-program"
                className="apply-input"
                value={programSlug}
                onChange={(e) => handleProgramSlugChange(e.target.value)}
                disabled={Boolean(lockedSlug)}
                required
              >
                <option value="">Choose a program…</option>
                {programs.map((p) => (
                  <option key={p.id} value={p.slug}>
                    {p.title} — {formatDurationWeeks(p)}
                  </option>
                ))}
              </select>
            </div>

            <div className="apply-field-row">
              <div className="apply-field" style={{ marginBottom: 0 }}>
                <label className="apply-field-label" htmlFor="apply-first">
                  First name <span aria-hidden>*</span>
                </label>
                <input
                  id="apply-first"
                  className="apply-input"
                  autoComplete="given-name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                />
              </div>
              <div className="apply-field" style={{ marginBottom: 0 }}>
                <label className="apply-field-label" htmlFor="apply-last">
                  Last name <span aria-hidden>*</span>
                </label>
                <input
                  id="apply-last"
                  className="apply-input"
                  autoComplete="family-name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="apply-field">
              <label className="apply-field-label" htmlFor="apply-email">
                Email <span aria-hidden>*</span>
              </label>
              <input
                id="apply-email"
                type="email"
                className="apply-input"
                autoComplete="email"
                inputMode="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="apply-field">
              <label className="apply-field-label" htmlFor="apply-phone">
                Phone <span className="muted">(optional)</span>
              </label>
              <input
                id="apply-phone"
                type="tel"
                className="apply-input"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div className="apply-field">
              <span className="apply-field-label apply-field-label--icon">
                <Plane size={16} strokeWidth={2.25} aria-hidden />
                Your stay in Kenya <span aria-hidden>*</span>
              </span>
              <p className="apply-stay-hint muted" style={{ margin: '0 0 0.65rem', fontSize: '0.88rem' }}>
                Pick arrival and departure calendar days. The fee is{' '}
                <strong>$50</strong> on the first and last day (airport transfers)
                and <strong>$30</strong> on each full day in between.{' '}
                <Link to="/faq">How pricing works</Link>.
              </p>
              <div className="apply-field-row apply-stay-dates">
                <div className="apply-field" style={{ marginBottom: 0 }}>
                  <label
                    className="apply-field-label apply-field-label--icon"
                    htmlFor="apply-arrival"
                  >
                    <CalendarDays size={16} strokeWidth={2.25} aria-hidden />
                    Arrival date
                  </label>
                  <input
                    id="apply-arrival"
                    type="date"
                    className="apply-input"
                    min={today}
                    value={stayStart}
                    onChange={(e) => handleArrivalChange(e.target.value)}
                    required
                  />
                </div>
                <div className="apply-field" style={{ marginBottom: 0 }}>
                  <label
                    className="apply-field-label apply-field-label--icon"
                    htmlFor="apply-departure"
                  >
                    <CalendarDays size={16} strokeWidth={2.25} aria-hidden />
                    Departure date
                  </label>
                  <input
                    id="apply-departure"
                    type="date"
                    className="apply-input"
                    min={departureMinYmd}
                    max={departureMaxYmd}
                    value={stayEnd}
                    onChange={(e) => setStayEnd(e.target.value)}
                    disabled={!stayStart}
                    required
                  />
                </div>
              </div>
              {selected && stayStart && minEndYmd && maxEndYmd ? (
                <p className="muted" style={{ fontSize: '0.82rem', margin: '-0.35rem 0 0.75rem' }}>
                  Allowed departure: {formatYmdDisplay(minEndYmd)} —{' '}
                  {formatYmdDisplay(maxEndYmd)} for this program.
                </p>
              ) : stayStart && !selected ? (
                <p className="muted" style={{ fontSize: '0.82rem', margin: '-0.35rem 0 0.75rem' }}>
                  Choose a program above so we can set the minimum and maximum
                  stay length for your departure date.
                </p>
              ) : null}
            </div>

            {stayPreview && !('error' in stayPreview) ? (
              <div className="apply-stay-summary" aria-live="polite">
                <h3 className="apply-stay-summary-title">
                  <MapPinned size={18} strokeWidth={2.25} aria-hidden />
                  Your selected stay
                </h3>
                <p className="apply-stay-summary-lead">
                  <strong>{formatYmdDisplay(stayStart)}</strong>
                  <span aria-hidden> → </span>
                  <strong>{formatYmdDisplay(stayEnd)}</strong>
                  <span className="apply-stay-meta">
                    {' '}
                    · {stayPreview.days} calendar day
                    {stayPreview.days === 1 ? '' : 's'} in Kenya
                    {stayPreview.nights > 0
                      ? ` (${stayPreview.nights} night${stayPreview.nights === 1 ? '' : 's'})`
                      : null}
                  </span>
                </p>
                <table className="apply-pricing-table">
                  <thead>
                    <tr>
                      <th scope="col">Day</th>
                      <th scope="col">What you pay</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stayPreview.pricing.lines.map((line) => (
                      <tr key={`${line.kind}-${line.dayNumber ?? line.label}`}>
                        <td>{line.label}</td>
                        <td>{formatCentsUsd(line.cents)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <th scope="row">Registration total</th>
                      <td>
                        <strong>
                          {formatCentsUsd(stayPreview.pricing.totalCents)} USD
                        </strong>
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            ) : stayPreview && 'error' in stayPreview ? (
              <p className="banner banner-warn" role="status">
                {stayPreview.error}
              </p>
            ) : null}

            <div className="apply-field">
              <label className="apply-field-label" htmlFor="apply-notes">
                Notes <span className="muted">(optional)</span>
              </label>
              <textarea
                id="apply-notes"
                className="apply-input apply-textarea"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Skills, dietary needs, questions for our team…"
              />
            </div>

            <div className="apply-pay-methods">
              <div
                className={`apply-pay-card${payMethod === 'stripe' ? ' is-selected' : ''}`}
              >
                <h3 className="apply-pay-card-title">
                  <StripeMark className="apply-pay-brand-svg apply-pay-brand-svg--stripe" />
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
                    disabled={busy || formInvalid}
                    title={
                      formInvalid
                        ? 'Fill in program, your details, and valid stay dates first'
                        : undefined
                    }
                  >
                    {busy ? 'Redirecting…' : 'Continue to secure checkout'}
                  </button>
                ) : null}
              </div>

              <div
                className={`apply-pay-card${payMethod === 'paypal' ? ' is-selected' : ''}`}
              >
                <h3 className="apply-pay-card-title">
                  <PayPalMark className="apply-pay-brand-svg apply-pay-brand-svg--paypal" />
                  <span>PayPal</span>
                </h3>
                <p>Pay with your PayPal balance or linked card.</p>
                <button
                  type="button"
                  className={`btn btn-secondary btn-block${payMethod === 'paypal' ? ' btn-primary' : ''}`}
                  onClick={() => setPayMethod('paypal')}
                  disabled={!paypalAvailable}
                >
                  Pay with PayPal
                </button>
                {!paypalClientId ? (
                  <p className="muted" style={{ fontSize: '0.82rem', marginTop: '0.5rem' }}>
                    PayPal needs <code className="inline-code">VITE_PAYPAL_CLIENT_ID</code>{' '}
                    in <code className="inline-code">.env.local</code> (and server PayPal
                    keys for the API). Until then, use card checkout.
                  </p>
                ) : null}
              </div>
            </div>

            {formInvalid ? (
              <p className="apply-pay-gate muted" role="status">
                Payment stays disabled until the form above is complete — program,
                name, email, and stay dates that match the program length (or fix
                any date warning shown).
              </p>
            ) : null}

            {error ? (
              <p className="banner banner-error" role="alert">
                {error}
              </p>
            ) : null}
          </form>

          {paypalAvailable && payMethod === 'paypal' ? (
            <PayPalScriptProvider
              options={{
                clientId: paypalClientId,
                currency: 'USD',
                intent: 'capture',
              }}
            >
              <PayPalApplicationButtons
                disabled={paypalDisabled}
                getPayload={buildPayload}
                onError={(msg) => setError(msg)}
              />
            </PayPalScriptProvider>
          ) : null}

          <p className="apply-footnote">
            <Lock className="apply-footnote-icon" size={15} strokeWidth={2.25} aria-hidden />
            <span>
              We never store card numbers on this site. By continuing you agree
              we may email you about this application. See{' '}
              <Link to="/legal/privacy">privacy</Link>.
            </span>
          </p>
        </div>

        <p className="apply-bottom-nav">
          <Link to="/kenya">Browse all Kenya programs</Link>
        </p>
      </section>
      </div>
    </>
  )
}
