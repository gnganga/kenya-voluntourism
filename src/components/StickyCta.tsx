import { Heart } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

/** Mobile-first: single sticky action — support link. Apply lives in the header only. */
export function StickyCta() {
  const { pathname } = useLocation()

  if (
    pathname.startsWith('/admin') ||
    pathname.startsWith('/apply') ||
    pathname.startsWith('/donate')
  ) {
    return null
  }

  const show =
    pathname.startsWith('/kenya') ||
    pathname === '/' ||
    pathname.startsWith('/faq') ||
    pathname.startsWith('/blog') ||
    pathname.startsWith('/legal')

  if (!show) return null

  return (
    <div className="sticky-cta" role="region" aria-label="Support our work">
      <Link to="/donate" className="sticky-cta-btn sticky-cta-btn--donate">
        <Heart size={18} strokeWidth={2.25} aria-hidden />
        Donate
      </Link>
    </div>
  )
}
