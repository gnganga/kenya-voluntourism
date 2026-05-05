/**
 * Pull remote program images into public/images/programs/<slug>/ so you can:
 * - Browse files on disk / commit them to git
 * - Point the DB at stable /images/programs/... URLs (no hotlink breakage)
 *
 * Usage:
 *   node scripts/download-program-images.mjs
 *   node scripts/download-program-images.mjs --dry-run
 *   node scripts/download-program-images.mjs --update-db
 *
 * Env (or .env.local at repo root):
 *   SUPABASE_URL or VITE_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY — required for --update-db; optional for fetch (anon only sees published rows)
 *
 * @see ProgramDetailPage + AdminProgramEditorPage (hero + gallery_urls)
 */
import { createClient } from '@supabase/supabase-js'
import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'public', 'images', 'programs')

function loadEnvLocal() {
  const p = join(root, '.env.local')
  if (!existsSync(p)) return
  const text = readFileSync(p, 'utf8')
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/)
    if (!m) continue
    let v = m[2].trim()
    if (
      (v.startsWith('"') && v.endsWith('"')) ||
      (v.startsWith("'") && v.endsWith("'"))
    ) {
      v = v.slice(1, -1)
    }
    if (process.env[m[1]] == null || process.env[m[1]] === '') {
      process.env[m[1]] = v
    }
  }
}

function safeSlug(slug) {
  return String(slug || 'program')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-|-$/g, '') || 'program'
}

function extFrom(url, contentType) {
  const ct = (contentType || '').toLowerCase()
  if (ct.includes('png')) return 'png'
  if (ct.includes('webp')) return 'webp'
  if (ct.includes('gif')) return 'gif'
  if (ct.includes('svg')) return 'svg'
  try {
    const p = new URL(url).pathname.toLowerCase()
    const m = p.match(/\.(jpe?g|png|webp|gif|svg)(\?|$)/)
    if (m) return m[1] === 'jpeg' ? 'jpg' : m[1]
  } catch {
    /* ignore */
  }
  return 'jpg'
}

/** @type {Map<string, string>} */
const fetched = new Map()

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function fetchWithRetry(url, maxAttempts = 3) {
  let lastError = null
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const timeoutMs = 10000 + (attempt - 1) * 5000
      const res = await fetch(url, {
        redirect: 'follow',
        signal: AbortSignal.timeout(timeoutMs),
      })
      return res
    } catch (error) {
      lastError = error
      const isLast = attempt === maxAttempts
      const msg =
        error?.cause?.code ||
        error?.code ||
        error?.message ||
        'unknown fetch error'
      if (!isLast) {
        console.warn(`  fetch attempt ${attempt}/${maxAttempts} failed: ${msg}`)
        await sleep(500 * attempt)
      }
    }
  }
  throw lastError || new Error('fetch failed')
}

async function ensureLocal(slug, url, baseName, dryRun) {
  const u = (url || '').trim()
  if (!u) return null
  if (u.startsWith('/') && !u.startsWith('//')) {
    return u
  }
  if (!/^https?:\/\//i.test(u)) {
    console.warn(`  skip (not http(s) or absolute): ${u.slice(0, 60)}…`)
    return null
  }
  if (fetched.has(u)) {
    return fetched.get(u)
  }
  const dir = join(outDir, safeSlug(slug))
  if (!dryRun) {
    mkdirSync(dir, { recursive: true })
  }
  if (dryRun) {
    console.log(`  would fetch → ${safeSlug(slug)}/${baseName}.*`)
    return null
  }
  let res
  try {
    res = await fetchWithRetry(u, 3)
  } catch (error) {
    const msg =
      error?.cause?.code || error?.code || error?.message || 'unknown error'
    console.warn(`  fetch failed after retries (${msg}): ${u.slice(0, 72)}`)
    return null
  }
  if (!res.ok) {
    console.warn(`  fetch failed ${res.status}: ${u.slice(0, 72)}`)
    return null
  }
  const buf = Buffer.from(await res.arrayBuffer())
  const ext = extFrom(u, res.headers.get('content-type'))
  const file = `${baseName}.${ext}`
  const abs = join(dir, file)
  writeFileSync(abs, buf)
  const web = `/images/programs/${safeSlug(slug)}/${file}`
  fetched.set(u, web)
  console.log(`  saved ${web}`)
  return web
}

async function main() {
  loadEnvLocal()
  const dryRun = process.argv.includes('--dry-run')
  const updateDb = process.argv.includes('--update-db')

  const url =
    process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || ''
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''
  const anonKey =
    process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || ''

  const key = serviceKey || anonKey
  if (!url || !key) {
    console.error(
      'Set SUPABASE_URL (or VITE_SUPABASE_URL) and SUPABASE_SERVICE_ROLE_KEY or VITE_SUPABASE_ANON_KEY',
    )
    process.exit(1)
  }
  if (updateDb && !serviceKey) {
    console.error('--update-db requires SUPABASE_SERVICE_ROLE_KEY (anon cannot update all rows).')
    process.exit(1)
  }

  const sb = createClient(url, key)
  const { data: rows, error } = await sb
    .from('programs')
    .select('id, slug, hero_image_url, gallery_urls, seo_og_image_url')
    .order('slug')

  if (error || !rows) {
    console.error(error?.message || 'no rows')
    process.exit(1)
  }

  /** @type {Record<string, { hero?: string, gallery?: string[], og?: string }>} */
  const manifest = {}

  for (const row of rows) {
    const slug = row.slug
    console.log(`\n${slug}`)
    const heroUrl = row.hero_image_url
    const gallery = Array.isArray(row.gallery_urls) ? row.gallery_urls : []
    const ogUrl = row.seo_og_image_url

    const heroPath = await ensureLocal(slug, heroUrl, 'hero', dryRun)
    const galleryPaths = []
    for (let i = 0; i < gallery.length; i++) {
      const p = await ensureLocal(
        slug,
        gallery[i],
        `gallery-${String(i + 1).padStart(2, '0')}`,
        dryRun,
      )
      if (p) galleryPaths.push(p)
    }

    let ogPath = heroPath
    if (ogUrl && ogUrl.trim() && ogUrl.trim() !== (heroUrl || '').trim()) {
      ogPath = await ensureLocal(slug, ogUrl, 'og', dryRun)
    } else if (heroPath && ogUrl?.trim() === heroUrl?.trim()) {
      ogPath = heroPath
    }

    if (!dryRun) {
      manifest[slug] = {
        hero: heroPath || undefined,
        gallery: galleryPaths.length ? galleryPaths : undefined,
        og: ogPath || undefined,
      }
    }

    if (updateDb && !dryRun) {
      const patch = {}
      if (heroPath) patch.hero_image_url = heroPath
      if (galleryPaths.length > 0) patch.gallery_urls = galleryPaths
      if (ogPath) patch.seo_og_image_url = ogPath
      if (Object.keys(patch).length === 0) {
        console.log('  (nothing new to write — skipped DB update)')
      } else {
        const { error: upErr } = await sb
          .from('programs')
          .update(patch)
          .eq('id', row.id)
        if (upErr) {
          console.error(`  DB update failed: ${upErr.message}`)
        } else {
          console.log(`  DB updated (${Object.keys(patch).join(', ')})`)
        }
      }
    }
  }

  if (!dryRun) {
    writeFileSync(
      join(outDir, 'manifest.json'),
      JSON.stringify(manifest, null, 2),
      'utf8',
    )
    console.log(`\nWrote ${join('public', 'images', 'programs', 'manifest.json')}`)
  }

  console.log(
    '\nDone. Site serves files under /images/programs/... (Vite public/).',
  )
  if (!updateDb && !dryRun) {
    console.log(
      'Re-run with --update-db (and service role) to rewrite program URLs in the database.',
    )
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
