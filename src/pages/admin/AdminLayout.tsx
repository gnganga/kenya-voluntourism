import { Link, Outlet, useNavigate } from 'react-router-dom'
import { getSupabaseBrowser } from '../../lib/supabase'
import { requireAdminLoader } from '../../lib/adminAuth'
import '../../styles/admin.css'

export async function adminLayoutLoader() {
  await requireAdminLoader()
  return null
}

export function AdminLayout() {
  const navigate = useNavigate()
  const sb = getSupabaseBrowser()

  async function signOut() {
    if (sb) await sb.auth.signOut()
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="admin-app">
      <header className="admin-header">
        <div className="admin-header-inner">
          <Link to="/admin/programs" className="admin-brand">
            CMS
          </Link>
          <nav className="admin-nav" aria-label="Admin">
            <Link to="/admin/programs">Programs</Link>
            <Link to="/admin/applications">Applications</Link>
            <Link to="/admin/blog">Blog</Link>
            <Link to="/admin/blog/comments">Comments</Link>
            <Link to="/admin/donations">Donations</Link>
            <Link to="/">View site</Link>
            <button type="button" className="admin-link-btn" onClick={signOut}>
              Sign out
            </button>
          </nav>
        </div>
      </header>
      <div className="admin-body">
        <Outlet />
      </div>
    </div>
  )
}
