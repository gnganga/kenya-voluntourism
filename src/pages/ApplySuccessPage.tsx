import { CheckCircle2 } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { PageSeo } from '../components/PageSeo'

export function ApplySuccessPage() {
  const [sp] = useSearchParams()
  const sessionId = sp.get('session_id')
  const provider = sp.get('provider') || 'stripe'

  return (
    <>
      <PageSeo
        title="Application payment received"
        description="Thank you — Acacia Abroad will confirm your placement by email."
        path="/apply/success"
      />
      <div className="layout-container">
      <div className="page prose apply-success-page">
        <p className="breadcrumb">
          <Link to="/apply">Apply</Link>
        </p>
        <div className="apply-success-icon" aria-hidden>
          <CheckCircle2 strokeWidth={1.85} />
        </div>
        <h1>You&apos;re all set for the next step</h1>
        <p className="muted">
          Your registration payment went through. We sent a confirmation to
          your inbox (check spam). Our team will verify placement availability
          and follow up within a few business days with onboarding and any
          balance details.
        </p>
        <p className="muted" style={{ fontSize: '0.88rem' }}>
          Paid with {provider === 'paypal' ? 'PayPal' : 'Stripe'} · Secure
          checkout
        </p>
        {sessionId ? (
          <p className="muted" style={{ fontSize: '0.82rem' }}>
            Reference: <code>{sessionId}</code>
          </p>
        ) : null}
        <Link to="/kenya" className="btn btn-primary">
          Back to programs
        </Link>{' '}
        <Link to="/faq" className="btn btn-secondary">
          FAQ
        </Link>
      </div>
      </div>
    </>
  )
}
