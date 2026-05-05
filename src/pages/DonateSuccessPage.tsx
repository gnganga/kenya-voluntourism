import { Heart } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { PageSeo } from '../components/PageSeo'

export function DonateSuccessPage() {
  const [sp] = useSearchParams()
  const provider = sp.get('provider') || 'stripe'

  return (
    <>
      <PageSeo
        title="Thank you for your gift"
        description="Your donation to Acacia Abroad was received."
        path="/donate/success"
      />
      <div className="layout-container">
      <div className="page prose donate-success-page">
        <p className="breadcrumb">
          <Link to="/donate">Donate</Link>
        </p>
        <div className="donate-success-icon" aria-hidden>
          <Heart strokeWidth={1.85} />
        </div>
        <h1>Thank you</h1>
        <p className="muted">
          Your gift is on its way. We sent a confirmation to the email you
          provided (check spam folders). Your support strengthens
          community-led work across our Kenya partnerships.
        </p>
        <p className="muted" style={{ fontSize: '0.88rem' }}>
          Payment: {provider === 'paypal' ? 'PayPal' : 'Stripe'} · Secure
          checkout
        </p>
        <Link to="/kenya" className="btn btn-primary">
          Explore programs
        </Link>{' '}
        <Link to="/" className="btn btn-secondary">
          Home
        </Link>
      </div>
      </div>
    </>
  )
}
