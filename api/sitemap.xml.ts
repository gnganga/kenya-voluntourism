/**
 * Dynamic sitemap for crawlers.
 *
 * Supabase env (server-only — `VITE_*` is not available to `api/*` on Vercel):
 * 1. `SUPABASE_URL` — project URL (same as `VITE_SUPABASE_URL`).
 * 2. API key, first match wins:
 *    - `SUPABASE_SERVICE_ROLE_KEY` — legacy `service_role` JWT
 *    - `SUPABASE_SECRET_KEY` — dashboard secret (`sb_secret_…`)
 *    - `SUPABASE_ANON_KEY` — legacy anon JWT or publishable key (`sb_publishable_…`);
 *      RLS must allow `select` on published `programs` / `blog_posts` for anon.
 *
 * If `SUPABASE_URL` or any key is missing, the response still returns static paths only.
 */
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { createClient } from '@supabase/supabase-js'

function escapeXml(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function supabaseKeyForSitemap(): string | undefined {
  return (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    undefined
  )
}

export default async function handler(
  _req: VercelRequest,
  res: VercelResponse,
) {
  const base =
    process.env.PUBLIC_SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'https://example.com')

  const staticPaths = [
    '/',
    '/kenya',
    '/donate',
    '/visit',
    '/visit/nairobi',
    '/visit/maasai-mara',
    '/visit/lake-naivasha',
    '/visit/amboseli',
    '/visit/kenya-coast',
    '/faq',
    '/blog',
    '/apply',
    '/legal/privacy',
    '/legal/terms',
    '/legal/cookies',
  ]

  let programSlugs: string[] = []
  let blogSlugs: string[] = []
  const url = process.env.SUPABASE_URL
  const key = supabaseKeyForSitemap()
  if (url && key) {
    const sb = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
    const [{ data: programs }, { data: posts }] = await Promise.all([
      sb.from('programs').select('slug').eq('published', true),
      sb.from('blog_posts').select('slug').eq('published', true),
    ])
    programSlugs = (programs || []).map((r) => r.slug as string).filter(Boolean)
    blogSlugs = (posts || []).map((r) => r.slug as string).filter(Boolean)
  }

  const urls = [
    ...staticPaths,
    ...programSlugs.map((s) => `/kenya/programs/${s}`),
    ...programSlugs.map((s) => `/apply/${s}`),
    ...blogSlugs.map((s) => `/blog/${s}`),
  ]

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (path) => `  <url>
    <loc>${escapeXml(`${base.replace(/\/$/, '')}${path}`)}</loc>
    <changefreq>weekly</changefreq>
  </url>`,
  )
  .join('\n')}
</urlset>`

  res.setHeader('Content-Type', 'application/xml; charset=utf-8')
  res.status(200).send(body)
}
