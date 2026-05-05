import { useState, type FormEvent } from 'react'
import { Link, useLoaderData, useNavigate, useParams } from 'react-router-dom'
import { mapBlogPostAdmin, type BlogPostRow } from '../../lib/content'
import { getSupabaseBrowser } from '../../lib/supabase'
import type { BlogPostAdmin } from '../../types/content'

function toDatetimeLocalValue(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function fromDatetimeLocalValue(s: string): string | null {
  const t = s.trim()
  if (!t) return null
  const d = new Date(t)
  return Number.isNaN(d.getTime()) ? null : d.toISOString()
}

export async function adminBlogEditorLoader({
  params,
}: {
  params: { postId?: string }
}): Promise<{ post: BlogPostAdmin | null }> {
  const id = params.postId
  if (!id || id === 'new') return { post: null }
  const sb = getSupabaseBrowser()
  if (!sb) return { post: null }
  const { data, error } = await sb.from('blog_posts').select('*').eq('id', id).maybeSingle()
  if (error || !data) throw new Response('Not found', { status: 404 })
  return { post: mapBlogPostAdmin(data as BlogPostRow) }
}

function emptyForm() {
  return {
    slug: '',
    title: '',
    excerpt: '',
    body_markdown: '',
    published_at_local: '',
    cover_image_url: '',
    seo_title: '',
    seo_description: '',
    published: false,
  }
}

export function AdminBlogEditorPage() {
  const { postId } = useParams()
  const isNew = postId === 'new' || !postId
  const loaderData = useLoaderData() as { post: BlogPostAdmin | null }
  const navigate = useNavigate()
  const initial = loaderData.post

  const [form, setForm] = useState(() => {
    if (!initial) return emptyForm()
    return {
      slug: initial.slug,
      title: initial.title,
      excerpt: initial.excerpt ?? '',
      body_markdown: initial.bodyMarkdown ?? '',
      published_at_local: toDatetimeLocalValue(initial.publishedAt),
      cover_image_url: initial.coverImageUrl ?? '',
      seo_title: initial.seoTitle ?? '',
      seo_description: initial.seoDescription ?? '',
      published: initial.published,
    }
  })

  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  function row() {
    return {
      slug: form.slug.trim().toLowerCase().replace(/\s+/g, '-'),
      title: form.title.trim(),
      excerpt: form.excerpt.trim() || null,
      body_markdown: form.body_markdown.trim() || null,
      published_at: fromDatetimeLocalValue(form.published_at_local),
      cover_image_url: form.cover_image_url.trim() || null,
      seo_title: form.seo_title.trim() || null,
      seo_description: form.seo_description.trim() || null,
      published: form.published,
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const sb = getSupabaseBrowser()
    if (!sb) return
    setBusy(true)
    setError(null)
    const payload = row()
    if (!payload.slug || !payload.title) {
      setError('Slug and title are required.')
      setBusy(false)
      return
    }

    if (isNew) {
      const { error: insErr } = await sb.from('blog_posts').insert(payload)
      setBusy(false)
      if (insErr) {
        setError(insErr.message)
        return
      }
      navigate('/admin/blog', { replace: true })
      return
    }

    if (!initial?.id) {
      setBusy(false)
      return
    }
    const { error: updErr } = await sb
      .from('blog_posts')
      .update(payload)
      .eq('id', initial.id)
    setBusy(false)
    if (updErr) {
      setError(updErr.message)
      return
    }
    navigate('/admin/blog', { replace: true })
  }

  async function onDelete() {
    if (isNew || !initial) return
    if (!confirm('Delete this post? This cannot be undone.')) return
    const sb = getSupabaseBrowser()
    if (!sb) return
    setBusy(true)
    const { error: delErr } = await sb.from('blog_posts').delete().eq('id', initial.id)
    setBusy(false)
    if (delErr) {
      setError(delErr.message)
      return
    }
    navigate('/admin/blog', { replace: true })
  }

  return (
    <div className="admin-page admin-editor">
      <p className="admin-breadcrumb">
        <Link to="/admin/blog">Blog</Link>
        {' / '}
        {isNew ? 'New' : 'Edit'}
      </p>
      <h1 className="admin-h1">{isNew ? 'New blog post' : 'Edit blog post'}</h1>

      <form onSubmit={onSubmit} className="admin-form admin-form-wide">
        <div className="field-row">
          <div className="field">
            <label htmlFor="blog-slug">Slug (URL)</label>
            <input
              id="blog-slug"
              required
              value={form.slug}
              onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
              placeholder="ethical-voluntourism-guide"
            />
          </div>
          <div className="field">
            <label htmlFor="blog-published-at">Published at</label>
            <input
              id="blog-published-at"
              type="datetime-local"
              value={form.published_at_local}
              onChange={(e) =>
                setForm((f) => ({ ...f, published_at_local: e.target.value }))
              }
            />
          </div>
        </div>
        <div className="field">
          <label htmlFor="blog-title">Title</label>
          <input
            id="blog-title"
            required
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          />
        </div>
        <div className="field">
          <label htmlFor="blog-excerpt">Excerpt</label>
          <textarea
            id="blog-excerpt"
            rows={2}
            value={form.excerpt}
            onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))}
            placeholder="Short summary for the blog index and SEO."
          />
        </div>
        <div className="field">
          <label htmlFor="blog-body">Body (Markdown)</label>
          <textarea
            id="blog-body"
            className="admin-textarea-code"
            rows={18}
            value={form.body_markdown}
            onChange={(e) =>
              setForm((f) => ({ ...f, body_markdown: e.target.value }))
            }
            placeholder="Article markdown…"
          />
        </div>
        <div className="field">
          <label htmlFor="blog-cover">Cover image URL (optional)</label>
          <input
            id="blog-cover"
            type="url"
            value={form.cover_image_url}
            onChange={(e) =>
              setForm((f) => ({ ...f, cover_image_url: e.target.value }))
            }
            placeholder="https://…"
          />
        </div>
        <div className="field">
          <label htmlFor="blog-seo-title">SEO title (optional)</label>
          <input
            id="blog-seo-title"
            value={form.seo_title}
            onChange={(e) =>
              setForm((f) => ({ ...f, seo_title: e.target.value }))
            }
          />
        </div>
        <div className="field-row field-checks">
          <label className="admin-check">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) =>
                setForm((f) => ({ ...f, published: e.target.checked }))
              }
            />
            Published
          </label>
        </div>
        <div className="field">
          <label htmlFor="blog-seo-desc">SEO description (optional)</label>
          <textarea
            id="blog-seo-desc"
            rows={2}
            value={form.seo_description}
            onChange={(e) =>
              setForm((f) => ({ ...f, seo_description: e.target.value }))
            }
          />
        </div>

        {error ? (
          <p className="banner banner-error" role="alert">
            {error}
          </p>
        ) : null}

        <div className="admin-form-actions">
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Saving…' : 'Save'}
          </button>
          <Link to="/admin/blog" className="btn btn-secondary">
            Cancel
          </Link>
          {!isNew ? (
            <button
              type="button"
              className="btn btn-ghost admin-danger"
              disabled={busy}
              onClick={onDelete}
            >
              Delete
            </button>
          ) : null}
        </div>
      </form>
    </div>
  )
}
