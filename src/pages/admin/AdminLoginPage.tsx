import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getSupabaseBrowser } from '../../lib/supabase'
import '../../styles/admin.css'

export function AdminLoginPage() {
  const isProd = import.meta.env.PROD
  const navigate = useNavigate()
  const sb = getSupabaseBrowser()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (!sb) {
    return (
      <div className="admin-login">
        <p>
          Supabase client is not configured. For production, set{' '}
          <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code>{' '}
          (e.g. in <code>.env.production.local</code> or your host&apos;s env).
        </p>
        <p className="admin-login-hint">
          Local dev normally uses defaults from <code>src/lib/env.ts</code> when you run{' '}
          <code>npm run dev</code> and <code>supabase start</code> on port 54321.
        </p>
        <Link to="/">Back to site</Link>
      </div>
    )
  }

  const supabase = sb

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    const { error: err } = await supabase.auth.signInWithPassword({ email, password })
    setBusy(false)
    if (err) {
      setError(err.message)
      return
    }
    navigate('/admin/programs', { replace: true })
  }

  return (
    <div className="admin-login">
      <div className="admin-login-card">
        <h1 className="admin-login-title">Staff sign in</h1>
        {isProd ? (
          <p className="admin-login-hint">
            Sign in with your staff credentials. New staff accounts are created by an
            administrator.
          </p>
        ) : (
          <p className="admin-login-hint">
            Use Supabase Auth. After your first account is created, grant admin in SQL:{' '}
            <code className="admin-code">
              update public.profiles set is_admin = true where email = &apos;you@example.com&apos;;
            </code>
          </p>
        )}
        <form onSubmit={onSubmit} className="admin-form">
          <div className="field">
            <label htmlFor="admin-email">Email</label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="admin-password">Password</label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {error ? (
            <p className="banner banner-error" role="alert">
              {error}
            </p>
          ) : null}
          <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <p className="admin-login-foot">
          <Link to="/">← Public site</Link>
          {!isProd ? (
            <>
              {' · '}
              <button
                type="button"
                className="admin-link-btn"
                onClick={async () => {
                  setError(null)
                  const pw = password || prompt('Choose a password (min 6 chars)') || ''
                  if (!email || pw.length < 6) {
                    setError('Enter email and use a password of at least 6 characters.')
                    return
                  }
                  setBusy(true)
                  const { error: err } = await supabase.auth.signUp({ email, password: pw })
                  setBusy(false)
                  if (err) setError(err.message)
                  else
                    setError(
                      'Check your email to confirm (if required), then run the SQL grant for is_admin.',
                    )
                }}
              >
                Create account
              </button>
            </>
          ) : null}
        </p>
      </div>
    </div>
  )
}
