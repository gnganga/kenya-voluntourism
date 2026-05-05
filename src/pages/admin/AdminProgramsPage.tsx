import { Link, useLoaderData } from 'react-router-dom'
import { mapProgram, type ProgramRow } from '../../lib/content'
import { getSupabaseBrowser } from '../../lib/supabase'
import type { Program } from '../../types/content'

export async function adminProgramsLoader(): Promise<{ programs: Program[] }> {
  const sb = getSupabaseBrowser()
  if (!sb) return { programs: [] }
  const { data, error } = await sb
    .from('programs')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('title', { ascending: true })
  if (error || !data) return { programs: [] }
  return { programs: (data as ProgramRow[]).map(mapProgram) }
}

export function AdminProgramsPage() {
  const { programs } = useLoaderData() as { programs: Program[] }

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <h1 className="admin-h1">Programs</h1>
        <Link to="/admin/programs/new" className="btn btn-primary">
          New program
        </Link>
      </div>
      <ul className="admin-list">
        {programs.map((p) => (
          <li key={p.id} className="admin-list-item">
            <div>
              <Link to={`/admin/programs/${p.id}`} className="admin-list-title">
                {p.title}
              </Link>
              <p className="admin-list-meta">
                /{p.slug}
                {p.published ? '' : ' · draft'}
                {p.featured ? ' · featured' : ''}
              </p>
            </div>
            <Link to={`/admin/programs/${p.id}`} className="btn btn-secondary btn-sm">
              Edit
            </Link>
          </li>
        ))}
      </ul>
      {programs.length === 0 ? (
        <p className="admin-empty">No programs yet. Create one or run Supabase migrations.</p>
      ) : null}
    </div>
  )
}
