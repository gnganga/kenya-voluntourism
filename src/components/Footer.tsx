import { Link } from 'react-router-dom'
import { SITE_NAME, SITE_TAGLINE } from '../lib/siteBrand'
import type { SiteSettings } from '../types/content'

type Props = { settings: SiteSettings | null }

export function Footer({ settings }: Props) {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div>
          <p className="footer-brand">{settings?.siteName || SITE_NAME}</p>
          <p className="footer-blurb">
            {settings?.footerBlurb ||
              'Ethical voluntourism with transparent fees and local partnerships.'}
          </p>
        </div>
        <div>
          <p className="footer-heading">Explore</p>
          <ul className="footer-links">
            <li>
              <Link to="/kenya">Kenya programs</Link>
            </li>
            <li>
              <Link to="/visit">Explore Kenya</Link>
            </li>
            <li>
              <Link to="/donate">Donate</Link>
            </li>
            <li>
              <Link to="/faq">FAQ</Link>
            </li>
            <li>
              <Link to="/blog">Blog</Link>
            </li>
            <li>
              <Link to="/apply">Apply</Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="footer-heading">Legal</p>
          <ul className="footer-links">
            <li>
              <Link to="/legal/privacy">Privacy</Link>
            </li>
            <li>
              <Link to="/legal/terms">Terms</Link>
            </li>
            <li>
              <Link to="/legal/cookies">Cookies</Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="footer-heading">Team</p>
          <ul className="footer-links">
            <li>
              <Link to="/admin/login">Staff login</Link>
            </li>
            <li>
              <Link to="/admin/programs">Manage content</Link>
            </li>
          </ul>
        </div>
      </div>
      <p className="footer-copy">
        © {new Date().getFullYear()} {SITE_NAME}. {SITE_TAGLINE} Program fees and
        availability subject to change.
      </p>
    </footer>
  )
}
