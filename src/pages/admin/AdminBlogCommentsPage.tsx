import { useState } from 'react'
import { Link, useLoaderData, useRevalidator } from 'react-router-dom'
import { getSupabaseBrowser } from '../../lib/supabase'
import type { BlogCommentModeration } from '../../types/content'

type Row = {
  id: string
  author_name: string
  body: string
  created_at: string
  approved: boolean
  blog_post_id: string
  blog_posts: { title: string; slug: string } | { title: string; slug: string }[] | null
}

function normalizePost(
  raw: Row['blog_posts'],
): { title: string; slug: string } | null {
  if (!raw) return null
  return Array.isArray(raw) ? raw[0] ?? null : raw
}

export async function adminBlogCommentsLoader(): Promise<{
  comments: BlogCommentModeration[]
}> {
  const sb = getSupabaseBrowser()
  if (!sb) return { comments: [] }
  const { data, error } = await sb
    .from('blog_comments')
    .select(
      'id, author_name, body, created_at, approved, blog_post_id, blog_posts ( title, slug )',
    )
    .order('created_at', { ascending: false })
  if (error || !data) return { comments: [] }
  const comments = (data as unknown as Row[]).map((r) => {
    const post = normalizePost(r.blog_posts)
    return {
      id: r.id,
      authorName: r.author_name,
      body: r.body,
      createdAt: r.created_at,
      approved: r.approved,
      blogPostId: r.blog_post_id,
      postTitle: post?.title ?? '(post)',
      postSlug: post?.slug ?? '',
    }
  })
  return { comments }
}

export function AdminBlogCommentsPage() {
  const { comments: initial } = useLoaderData() as {
    comments: BlogCommentModeration[]
  }
  const revalidator = useRevalidator()
  const [busyId, setBusyId] = useState<string | null>(null)

  async function approve(id: string) {
    const sb = getSupabaseBrowser()
    if (!sb) return
    setBusyId(id)
    await sb.from('blog_comments').update({ approved: true }).eq('id', id)
    setBusyId(null)
    revalidator.revalidate()
  }

  async function remove(id: string) {
    if (!confirm('Delete this comment permanently?')) return
    const sb = getSupabaseBrowser()
    if (!sb) return
    setBusyId(id)
    await sb.from('blog_comments').delete().eq('id', id)
    setBusyId(null)
    revalidator.revalidate()
  }

  const pending = initial.filter((c) => !c.approved)
  const live = initial.filter((c) => c.approved)

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <h1 className="admin-h1">Blog comments</h1>
        <Link to="/admin/blog" className="btn btn-secondary">
          Blog posts
        </Link>
      </div>
      <p className="admin-login-hint">
        New visitor comments are <strong>pending</strong> until you approve them
        here. Only approved comments appear on the public site.
      </p>

      <h2 className="admin-h2">Pending ({pending.length})</h2>
      {pending.length === 0 ? (
        <p className="admin-empty">Nothing waiting.</p>
      ) : (
        <ul className="admin-comment-list">
          {pending.map((c) => (
            <li key={c.id} className="admin-comment-item">
              <p className="admin-comment-meta">
                <strong>{c.authorName}</strong>
                {' · '}
                <time dateTime={c.createdAt}>
                  {new Date(c.createdAt).toLocaleString()}
                </time>
                {' · '}
                <Link to={`/blog/${c.postSlug}`} target="_blank" rel="noreferrer">
                  {c.postTitle}
                </Link>
              </p>
              <p className="admin-comment-body">{c.body}</p>
              <div className="admin-comment-actions">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={busyId === c.id}
                  onClick={() => approve(c.id)}
                >
                  Approve
                </button>
                <button
                  type="button"
                  className="btn btn-ghost admin-danger btn-sm"
                  disabled={busyId === c.id}
                  onClick={() => remove(c.id)}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <h2 className="admin-h2">Published ({live.length})</h2>
      {live.length === 0 ? (
        <p className="admin-empty">No approved comments yet.</p>
      ) : (
        <ul className="admin-comment-list admin-comment-list-compact">
          {live.slice(0, 40).map((c) => (
            <li key={c.id} className="admin-comment-item admin-comment-item-compact">
              <p className="admin-comment-meta">
                <strong>{c.authorName}</strong>
                {' · '}
                <Link to={`/blog/${c.postSlug}`} target="_blank" rel="noreferrer">
                  {c.postTitle}
                </Link>
              </p>
              <p className="admin-comment-body">{c.body}</p>
              <button
                type="button"
                className="btn btn-ghost admin-danger btn-sm"
                disabled={busyId === c.id}
                onClick={() => remove(c.id)}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
      {live.length > 40 ? (
        <p className="muted">Showing 40 most recent published comments.</p>
      ) : null}
    </div>
  )
}
