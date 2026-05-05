import { useState } from 'react'

const STORAGE_KEY = 'kv_cookie_consent'

function readHasStoredConsent(): boolean {
  try {
    return Boolean(localStorage.getItem(STORAGE_KEY))
  } catch {
    return false
  }
}

export function CookieConsent() {
  const [visible, setVisible] = useState(() => !readHasStoredConsent())

  function accept() {
    try {
      localStorage.setItem(STORAGE_KEY, 'accepted')
    } catch {
      /* ignore */
    }
    setVisible(false)
    window.dispatchEvent(new Event('kv-consent-changed'))
  }

  function reject() {
    try {
      localStorage.setItem(STORAGE_KEY, 'rejected')
    } catch {
      /* ignore */
    }
    setVisible(false)
    window.dispatchEvent(new Event('kv-consent-changed'))
  }

  if (!visible) return null

  return (
    <div className="cookie-banner" role="dialog" aria-labelledby="cookie-title">
      <div className="cookie-inner">
        <p id="cookie-title" className="cookie-title">
          Cookies &amp; analytics
        </p>
        <p className="cookie-text">
          We use essential cookies for payments and security. Optional analytics
          help us improve the site. Read the{' '}
          <a href="/legal/cookies">cookie notice</a>.
        </p>
        <div className="cookie-actions">
          <button type="button" className="btn btn-ghost" onClick={reject}>
            Essential only
          </button>
          <button type="button" className="btn btn-primary" onClick={accept}>
            Accept
          </button>
        </div>
      </div>
    </div>
  )
}
