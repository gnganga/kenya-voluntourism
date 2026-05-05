import { Heart, LogIn, Plane } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { SITE_NAME, SITE_TAGLINE } from '../lib/siteBrand'
import type { SiteSettings } from '../types/content'

type Props = { settings: SiteSettings | null }

/** Donate uses a dedicated header control; Apply stays the primary CTA. */
const defaultNav = [
  { label: 'Kenya programs', href: '/kenya' },
  { label: 'Explore Kenya', href: '/visit' },
  { label: 'FAQ', href: '/faq' },
  { label: 'Blog', href: '/blog' },
]

export function Header({ settings }: Props) {
  const [open, setOpen] = useState(false)
  const rawNav = settings?.nav?.length ? settings.nav : defaultNav
  const nav = rawNav.filter(
    (item) => item.href !== '/apply' && item.href !== '/donate',
  )

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" className="logo logo-lockup" onClick={() => setOpen(false)}>
          <img
            src="/brand/acacia-icon.svg"
            alt=""
            width={36}
            height={36}
            className="logo-mark-img"
            decoding="async"
          />
          <span className="logo-wordmark">
            <span className="logo-text">
              {settings?.siteName || SITE_NAME}
            </span>
            <span className="logo-slogan">{SITE_TAGLINE}</span>
          </span>
        </Link>

        <button
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="primary-nav"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
          <span className="nav-toggle-bar" />
          <span className="nav-toggle-bar" />
          <span className="nav-toggle-bar" />
        </button>

        <nav
          id="primary-nav"
          className={`primary-nav ${open ? 'is-open' : ''}`}
          aria-label="Primary"
        >
          <ul className="nav-list">
            {nav.map((item) => (
              <li key={item.href}>
                <NavLink
                  to={item.href || '#'}
                  className={({ isActive }) =>
                    `nav-link${isActive ? ' is-active' : ''}`
                  }
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
            <li>
              <NavLink
                to="/admin/login"
                className={({ isActive }) =>
                  `nav-link nav-login${isActive ? ' is-active' : ''}`
                }
                onClick={() => setOpen(false)}
              >
                <LogIn size={15} strokeWidth={2} aria-hidden className="nav-login-icon" />
                Login
              </NavLink>
            </li>
            <li className="nav-actions">
              <NavLink
                to="/donate"
                className={({ isActive }) =>
                  `nav-donate${isActive ? ' is-active' : ''}`
                }
                onClick={() => setOpen(false)}
              >
                <Heart size={16} strokeWidth={2.25} aria-hidden className="nav-action-icon" />
                Donate
              </NavLink>
              <NavLink
                to="/apply"
                className={({ isActive }) =>
                  `nav-cta${isActive ? ' is-active' : ''}`
                }
                onClick={() => setOpen(false)}
              >
                <Plane size={16} strokeWidth={2.25} aria-hidden className="nav-action-icon" />
                Apply
              </NavLink>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  )
}
