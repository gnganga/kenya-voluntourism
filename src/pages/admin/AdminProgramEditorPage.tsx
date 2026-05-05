import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useLoaderData, useNavigate, useParams } from 'react-router-dom'
import { mapProgram, type ProgramRow } from '../../lib/content'
import { getSupabaseBrowser } from '../../lib/supabase'
import type { Program } from '../../types/content'

function linesToArray(s: string): string[] {
  return s
    .split('\n')
    .map((x) => x.trim())
    .filter(Boolean)
}

function looksLikeImageUrl(s: string): boolean {
  const t = s.trim()
  if (!t) return false
  if (t.startsWith('/')) return true
  try {
    const u = new URL(t)
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return false
    const p = u.pathname.toLowerCase()
    if (/\.(jpe?g|png|webp|gif|avif|svg)(\?|$)/.test(p)) return true
    if (u.hostname.includes('unsplash.com')) return true
    if (u.hostname.includes('supabase.co') && p.includes('/object/public/')) return true
    return false
  } catch {
    return false
  }
}

export async function adminProgramEditorLoader({
  params,
}: {
  params: { programId?: string }
}): Promise<{ program: Program | null }> {
  const id = params.programId
  if (!id || id === 'new') return { program: null }
  const sb = getSupabaseBrowser()
  if (!sb) return { program: null }
  const { data, error } = await sb.from('programs').select('*').eq('id', id).maybeSingle()
  if (error || !data) throw new Response('Not found', { status: 404 })
  return { program: mapProgram(data as ProgramRow) }
}

function emptyForm() {
  return {
    slug: '',
    destination_slug: 'kenya',
    title: '',
    location: '',
    duration_min_weeks: 1,
    duration_max_weeks: 12,
    start_dates_note: '',
    min_age: '' as string | number,
    price_from: '' as string | number,
    currency: 'USD',
    stripe_price_id: '',
    teaser: '',
    body_markdown: '',
    hero_image_url: '',
    gallery_urls_text: '',
    impact_blurb: '',
    eligibility_text: '',
    sdg_tags_text: '',
    featured: false,
    sort_order: 0,
    published: false,
    seo_title: '',
    seo_description: '',
    seo_og_image_url: '',
  }
}

export function AdminProgramEditorPage() {
  const { programId } = useParams()
  const isNew = programId === 'new' || !programId
  const loaderData = useLoaderData() as { program: Program | null }
  const navigate = useNavigate()
  const initial = loaderData.program

  const [form, setForm] = useState(() => {
    if (!initial) return emptyForm()
    return {
      slug: initial.slug,
      destination_slug: initial.destinationSlug,
      title: initial.title,
      location: initial.location || '',
      duration_min_weeks: initial.durationMinWeeks,
      duration_max_weeks: initial.durationMaxWeeks,
      start_dates_note: initial.startDatesNote || '',
      min_age: initial.minAge ?? '',
      price_from: initial.priceFrom ?? '',
      currency: initial.currency,
      stripe_price_id: initial.stripePriceId || '',
      teaser: initial.teaser || '',
      body_markdown: initial.bodyMarkdown || '',
      hero_image_url: initial.heroImageUrl || '',
      gallery_urls_text: (initial.galleryUrls || []).join('\n'),
      impact_blurb: initial.impactBlurb || '',
      eligibility_text: (initial.eligibility || []).join('\n'),
      sdg_tags_text: (initial.sdgTags || []).join('\n'),
      featured: initial.featured,
      sort_order: initial.sortOrder,
      published: initial.published,
      seo_title: initial.seoTitle || '',
      seo_description: initial.seoDescription || '',
      seo_og_image_url: initial.seoOgImageUrl || '',
    }
  })

  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [uploadBusy, setUploadBusy] = useState(false)

  async function onUploadHero(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    const sb = getSupabaseBrowser()
    if (!file || !sb) return
    setUploadBusy(true)
    setError(null)
    const safe = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`
    const path = `hero/${safe}`
    const { error: upErr } = await sb.storage.from('program-media').upload(path, file, {
      upsert: true,
    })
    setUploadBusy(false)
    if (upErr) {
      setError(upErr.message)
      return
    }
    const { data } = sb.storage.from('program-media').getPublicUrl(path)
    setForm((f) => ({ ...f, hero_image_url: data.publicUrl }))
  }

  function row() {
    const minAge =
      form.min_age === '' ? null : Number(form.min_age)
    const priceFrom =
      form.price_from === '' ? null : Number(form.price_from)
    return {
      slug: form.slug.trim().toLowerCase().replace(/\s+/g, '-'),
      destination_slug: form.destination_slug.trim() || 'kenya',
      title: form.title.trim(),
      location: form.location.trim() || null,
      duration_min_weeks: Number(form.duration_min_weeks) || 1,
      duration_max_weeks: Number(form.duration_max_weeks) || 12,
      start_dates_note: form.start_dates_note.trim() || null,
      min_age: Number.isFinite(minAge as number) ? minAge : null,
      price_from: Number.isFinite(priceFrom as number) ? priceFrom : null,
      currency: form.currency.trim() || 'USD',
      stripe_price_id: form.stripe_price_id.trim() || null,
      teaser: form.teaser.trim() || null,
      body_markdown: form.body_markdown.trim() || null,
      hero_image_url: form.hero_image_url.trim() || null,
      gallery_urls: linesToArray(form.gallery_urls_text),
      impact_blurb: form.impact_blurb.trim() || null,
      eligibility: linesToArray(form.eligibility_text),
      sdg_tags: linesToArray(form.sdg_tags_text),
      featured: form.featured,
      sort_order: Number(form.sort_order) || 0,
      published: form.published,
      seo_title: form.seo_title.trim() || null,
      seo_description: form.seo_description.trim() || null,
      seo_og_image_url: form.seo_og_image_url.trim() || null,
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
      const { error: insErr } = await sb.from('programs').insert(payload)
      setBusy(false)
      if (insErr) {
        setError(insErr.message)
        return
      }
      navigate('/admin/programs', { replace: true })
      return
    }

    if (!initial?.id) {
      setBusy(false)
      return
    }
    const { error: updErr } = await sb.from('programs').update(payload).eq('id', initial.id)
    setBusy(false)
    if (updErr) {
      setError(updErr.message)
      return
    }
    navigate('/admin/programs', { replace: true })
  }

  async function onDelete() {
    if (isNew || !initial) return
    if (!confirm('Delete this program? This cannot be undone.')) return
    const sb = getSupabaseBrowser()
    if (!sb) return
    setBusy(true)
    const { error: delErr } = await sb.from('programs').delete().eq('id', initial.id)
    setBusy(false)
    if (delErr) {
      setError(delErr.message)
      return
    }
    navigate('/admin/programs', { replace: true })
  }

  return (
    <div className="admin-page admin-editor">
      <p className="admin-breadcrumb">
        <Link to="/admin/programs">Programs</Link>
        {' / '}
        {isNew ? 'New' : 'Edit'}
      </p>
      <h1 className="admin-h1">{isNew ? 'New program' : 'Edit program'}</h1>

      <form onSubmit={onSubmit} className="admin-form admin-form-wide">
        <div className="field-row">
          <div className="field">
            <label htmlFor="slug">Slug (URL)</label>
            <input
              id="slug"
              required
              value={form.slug}
              onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
              placeholder="teaching-kenya"
            />
          </div>
          <div className="field">
            <label htmlFor="destination">Destination</label>
            <input
              id="destination"
              value={form.destination_slug}
              onChange={(e) =>
                setForm((f) => ({ ...f, destination_slug: e.target.value }))
              }
            />
          </div>
        </div>
        <div className="field">
          <label htmlFor="title">Title</label>
          <input
            id="title"
            required
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          />
        </div>
        <div className="field-row">
          <div className="field">
            <label htmlFor="location">Location</label>
            <input
              id="location"
              value={form.location}
              onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
            />
          </div>
          <div className="field">
            <label htmlFor="sort">Sort order</label>
            <input
              id="sort"
              type="number"
              value={form.sort_order}
              onChange={(e) =>
                setForm((f) => ({ ...f, sort_order: Number(e.target.value) }))
              }
            />
          </div>
        </div>
        <div className="field-row">
          <div className="field">
            <label htmlFor="dmin">Min weeks</label>
            <input
              id="dmin"
              type="number"
              min={1}
              value={form.duration_min_weeks}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  duration_min_weeks: Number(e.target.value),
                }))
              }
            />
          </div>
          <div className="field">
            <label htmlFor="dmax">Max weeks</label>
            <input
              id="dmax"
              type="number"
              min={1}
              value={form.duration_max_weeks}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  duration_max_weeks: Number(e.target.value),
                }))
              }
            />
          </div>
          <div className="field">
            <label htmlFor="minage">Min age</label>
            <input
              id="minage"
              type="number"
              min={0}
              value={form.min_age}
              onChange={(e) => setForm((f) => ({ ...f, min_age: e.target.value }))}
            />
          </div>
        </div>
        <div className="field">
          <label htmlFor="starts">Start dates note</label>
          <input
            id="starts"
            value={form.start_dates_note}
            onChange={(e) =>
              setForm((f) => ({ ...f, start_dates_note: e.target.value }))
            }
          />
        </div>
        <div className="field-row">
          <div className="field">
            <label htmlFor="price">Price from</label>
            <input
              id="price"
              type="number"
              step="0.01"
              min={0}
              value={form.price_from}
              onChange={(e) =>
                setForm((f) => ({ ...f, price_from: e.target.value }))
              }
            />
          </div>
          <div className="field">
            <label htmlFor="currency">Currency</label>
            <input
              id="currency"
              value={form.currency}
              onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value }))}
            />
          </div>
          <div className="field">
            <label htmlFor="stripe">Stripe Price ID</label>
            <input
              id="stripe"
              value={form.stripe_price_id}
              onChange={(e) =>
                setForm((f) => ({ ...f, stripe_price_id: e.target.value }))
              }
              placeholder="price_..."
            />
          </div>
        </div>
        <div className="field">
          <label htmlFor="teaser">Teaser</label>
          <textarea
            id="teaser"
            rows={2}
            value={form.teaser}
            onChange={(e) => setForm((f) => ({ ...f, teaser: e.target.value }))}
          />
        </div>
        <div className="field">
          <label htmlFor="body">Body (Markdown)</label>
          <textarea
            id="body"
            rows={12}
            className="admin-textarea-code"
            value={form.body_markdown}
            onChange={(e) =>
              setForm((f) => ({ ...f, body_markdown: e.target.value }))
            }
          />
        </div>
        <div className="field">
          <label htmlFor="hero">Hero image URL</label>
          <input
            id="hero"
            value={form.hero_image_url}
            onChange={(e) =>
              setForm((f) => ({ ...f, hero_image_url: e.target.value }))
            }
          />
          <div className="admin-upload-row">
            <label className="btn btn-secondary btn-sm">
              Upload to storage
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={onUploadHero}
                disabled={uploadBusy}
              />
            </label>
            {uploadBusy ? <span className="muted">Uploading…</span> : null}
          </div>
          {looksLikeImageUrl(form.hero_image_url) ? (
            <img
              className="admin-image-preview"
              src={form.hero_image_url.trim()}
              alt=""
              loading="lazy"
              decoding="async"
            />
          ) : null}
        </div>
        <div className="field">
          <label htmlFor="gallery">Gallery image URLs (one per line)</label>
          <textarea
            id="gallery"
            rows={3}
            value={form.gallery_urls_text}
            onChange={(e) =>
              setForm((f) => ({ ...f, gallery_urls_text: e.target.value }))
            }
          />
          {linesToArray(form.gallery_urls_text).some(looksLikeImageUrl) ? (
            <div className="admin-gallery-preview">
              {linesToArray(form.gallery_urls_text)
                .filter(looksLikeImageUrl)
                .map((src) => (
                  <img key={src} src={src} alt="" loading="lazy" decoding="async" />
                ))}
            </div>
          ) : null}
        </div>
        <div className="field">
          <label htmlFor="impact">Impact blurb</label>
          <textarea
            id="impact"
            rows={2}
            value={form.impact_blurb}
            onChange={(e) =>
              setForm((f) => ({ ...f, impact_blurb: e.target.value }))
            }
          />
        </div>
        <div className="field">
          <label htmlFor="elig">Eligibility (one per line)</label>
          <textarea
            id="elig"
            rows={3}
            value={form.eligibility_text}
            onChange={(e) =>
              setForm((f) => ({ ...f, eligibility_text: e.target.value }))
            }
          />
        </div>
        <div className="field">
          <label htmlFor="sdg">Impact tags (one per line)</label>
          <textarea
            id="sdg"
            rows={2}
            value={form.sdg_tags_text}
            onChange={(e) =>
              setForm((f) => ({ ...f, sdg_tags_text: e.target.value }))
            }
          />
        </div>
        <div className="field-row field-checks">
          <label className="admin-check">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) =>
                setForm((f) => ({ ...f, featured: e.target.checked }))
              }
            />
            Featured
          </label>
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
          <label htmlFor="seo_title">SEO title</label>
          <input
            id="seo_title"
            value={form.seo_title}
            onChange={(e) => setForm((f) => ({ ...f, seo_title: e.target.value }))}
          />
        </div>
        <div className="field">
          <label htmlFor="seo_desc">SEO description</label>
          <textarea
            id="seo_desc"
            rows={2}
            value={form.seo_description}
            onChange={(e) =>
              setForm((f) => ({ ...f, seo_description: e.target.value }))
            }
          />
        </div>
        <div className="field">
          <label htmlFor="seo_og">SEO OG image URL</label>
          <input
            id="seo_og"
            value={form.seo_og_image_url}
            onChange={(e) =>
              setForm((f) => ({ ...f, seo_og_image_url: e.target.value }))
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
          <Link to="/admin/programs" className="btn btn-secondary">
            Cancel
          </Link>
          {!isNew ? (
            <button
              type="button"
              className="btn btn-ghost admin-danger"
              onClick={onDelete}
              disabled={busy}
            >
              Delete
            </button>
          ) : null}
        </div>
      </form>
    </div>
  )
}
