import { useState, type FormEvent } from 'react'
import { getSupabaseBrowser } from '../lib/supabase'
import type { BlogCommentPublic } from '../types/content'

const MIN_COOLDOWN_MS = 45_000

type Props = {
  blogPostId: string
  initialComments: BlogCommentPublic[]
}

export function BlogCommentSection({ blogPostId, initialComments }: Props) {
  const [comments] = useState(initialComments)
  const [authorName, setAuthorName] = useState('')
  const [body, setBody] = useState('')
  /** Honeypot — leave empty (bots often fill this). */
  const [trap, setTrap] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)

    if (trap.trim() !== '') {
      setSubmitted(true)
      setAuthorName('')
      setBody('')
      return
    }

    const name = authorName.trim()
    const text = body.trim()
    if (name.length < 1 || name.length > 100) {
      setError('Please enter a name (up to 100 characters).')
      return
    }
    if (text.length < 1 || text.length > 4000) {
      setError('Please enter a comment (up to 4,000 characters).')
      return
    }

    const key = `blog-comment-cooldown:${blogPostId}`
    const last = Number(sessionStorage.getItem(key) || '0')
    if (Date.now() - last < MIN_COOLDOWN_MS) {
      setError('Please wait a moment before posting another comment.')
      return
    }

    const sb = getSupabaseBrowser()
    if (!sb) {
      setError('Unable to connect. Try again later.')
      return
    }

    setBusy(true)
    const { error: insErr } = await sb.from('blog_comments').insert({
      blog_post_id: blogPostId,
      author_name: name,
      body: text,
    })
    setBusy(false)

    if (insErr) {
      setError(insErr.message)
      return
    }

    sessionStorage.setItem(key, String(Date.now()))
    setSubmitted(true)
    setAuthorName('')
    setBody('')
  }

  return (
    <section
      className="blog-comments"
      aria-labelledby="blog-comments-heading"
    >
      <h2 id="blog-comments-heading" className="blog-discussion-title">
        Comments
      </h2>
      <p className="muted blog-comments-intro">
        No account needed. Comments appear after a quick review to keep spam
        out.
      </p>

      <ul className="blog-comment-list">
        {comments.map((c) => (
          <li key={c.id} className="blog-comment-card">
            <div className="blog-comment-meta">
              <strong className="blog-comment-author">{c.authorName}</strong>
              <time dateTime={c.createdAt}>
                {new Date(c.createdAt).toLocaleString(undefined, {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })}
              </time>
            </div>
            <p className="blog-comment-body">{c.body}</p>
          </li>
        ))}
      </ul>
      {comments.length === 0 ? (
        <p className="muted blog-comment-empty">No comments yet—be the first.</p>
      ) : null}

      {submitted ? (
        <p className="blog-comment-thanks" role="status">
          Thanks! Your comment was submitted and will show up here after we
          give it a quick look.
        </p>
      ) : (
        <form className="blog-comment-form" onSubmit={onSubmit} noValidate>
          <div className="field">
            <label htmlFor="comment-name">Name</label>
            <input
              id="comment-name"
              name="name"
              autoComplete="name"
              maxLength={100}
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="How should we show your name?"
              required
            />
          </div>
          <div className="field hp-field" aria-hidden="true">
            <label htmlFor="comment-website">Website</label>
            <input
              id="comment-website"
              tabIndex={-1}
              autoComplete="off"
              value={trap}
              onChange={(e) => setTrap(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="comment-body">Comment</label>
            <textarea
              id="comment-body"
              name="comment"
              rows={5}
              maxLength={4000}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Questions or thoughts about volunteering in Kenya…"
              required
            />
          </div>
          {error ? (
            <p className="banner banner-error" role="alert">
              {error}
            </p>
          ) : null}
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Sending…' : 'Post comment'}
          </button>
        </form>
      )}
    </section>
  )
}
