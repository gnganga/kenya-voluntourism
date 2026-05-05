import { useEffect, useState } from 'react'

const GA_ID = import.meta.env.VITE_GA4_MEASUREMENT_ID as string | undefined

function readConsent() {
  try {
    return localStorage.getItem('kv_cookie_consent') === 'accepted'
  } catch {
    return false
  }
}

export function Analytics() {
  const [consented, setConsented] = useState(readConsent)

  useEffect(() => {
    function onConsent() {
      setConsented(readConsent())
    }
    window.addEventListener('kv-consent-changed', onConsent)
    return () => window.removeEventListener('kv-consent-changed', onConsent)
  }, [])

  useEffect(() => {
    if (!GA_ID || !consented) return

    const s = document.createElement('script')
    s.async = true
    s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`
    document.head.appendChild(s)

    const inline = document.createElement('script')
    inline.textContent = `
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', '${GA_ID}', { anonymize_ip: true });
    `
    document.head.appendChild(inline)

    return () => {
      s.remove()
      inline.remove()
    }
  }, [consented])

  return null
}
