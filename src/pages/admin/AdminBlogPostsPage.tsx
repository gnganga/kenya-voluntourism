import { Link, useLoaderData } from 'react-router-dom'
import { mapBlogPostAdmin, type BlogPostRow } from '../../lib/content'
import { getSupabaseBrowser } from '../../lib/supabase'
import type { BlogPostAdmin } from '../../types/content'

export async function adminBlogPostsLoader(): Promise<{ posts: BlogPostAdmin[] }> {
  const sb = getSupabaseBrowser()
  if (!sb) return { posts: [] }
  const { data, error } = await sb
    .from('blog_posts')
    .select('*')
    .order('published_at', { ascending: false, nullsFirst: false })
    .order('title', { ascending: true })
  if (error || !data) return { posts: [] }
  return { posts: (data as BlogPostRow[]).map(mapBlogPostAdmin) }
}

export function AdminBlogPostsPage() {
  const { posts } = useLoaderData() as { posts: BlogPostAdmin[] }

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <h1 className="admin-h1">Blog posts</h1>
        <div className="admin-page-head-actions">
          <Link to="/admin/blog/comments" className="btn btn-secondary">
            Moderate comments
          </Link>
          <Link to="/admin/blog/new" className="btn btn-primary">
            New post
          </Link>
        </div>
      </div>
      <ul className="admin-list">
        {posts.map((p) => (
          <li key={p.id} className="admin-list-item">
            <div>
              <Link to={`/admin/blog/${p.id}`} className="admin-list-title">
                {p.title}
              </Link>
              <p className="admin-list-meta">
                /blog/{p.slug}
                {p.published ? '' : ' · draft'}
                {p.publishedAt
                  ? ` · ${new Date(p.publishedAt).toLocaleDateString()}`
                  : ''}
              </p>
            </div>
            <Link to={`/admin/blog/${p.id}`} className="btn btn-secondary btn-sm">
              Edit
            </Link>
          </li>
        ))}
      </ul>
      {posts.length === 0 ? (
        <p className="admin-empty">
          No posts yet. Create one or run Supabase migrations.
        </p>
      ) : null}
    </div>
  )
}
