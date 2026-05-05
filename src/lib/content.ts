import type {
  AddonTour,
  BlogCommentPublic,
  BlogPost,
  BlogPostAdmin,
  Faq,
  Program,
  SiteSettings,
} from '../types/content'
import { getSupabaseBrowser } from './supabase'

export type ProgramRow = {
  id: string
  slug: string
  destination_slug: string
  title: string
  location: string | null
  duration_min_weeks: number
  duration_max_weeks: number
  start_dates_note: string | null
  min_age: number | null
  price_from: number | string | null
  currency: string
  stripe_price_id: string | null
  teaser: string | null
  body_markdown: string | null
  hero_image_url: string | null
  gallery_urls: string[] | null
  impact_blurb: string | null
  eligibility: string[] | null
  sdg_tags: string[] | null
  featured: boolean
  sort_order: number
  published: boolean
  seo_title: string | null
  seo_description: string | null
  seo_og_image_url: string | null
}

export type BlogPostRow = {
  id: string
  slug: string
  title: string
  excerpt: string | null
  body_markdown: string | null
  published_at: string | null
  cover_image_url: string | null
  seo_title: string | null
  seo_description: string | null
  published: boolean
}

export function mapBlogPostAdmin(r: BlogPostRow): BlogPostAdmin {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    excerpt: r.excerpt,
    bodyMarkdown: r.body_markdown,
    publishedAt: r.published_at,
    coverImageUrl: r.cover_image_url,
    seoTitle: r.seo_title,
    seoDescription: r.seo_description,
    published: r.published,
  }
}

export function mapProgram(r: ProgramRow): Program {
  const pf =
    r.price_from == null ? null : Number(r.price_from)
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    destinationSlug: r.destination_slug,
    location: r.location,
    durationMinWeeks: r.duration_min_weeks,
    durationMaxWeeks: r.duration_max_weeks,
    startDatesNote: r.start_dates_note,
    minAge: r.min_age,
    priceFrom: pf,
    currency: r.currency,
    stripePriceId: r.stripe_price_id,
    teaser: r.teaser,
    bodyMarkdown: r.body_markdown,
    heroImageUrl: r.hero_image_url,
    galleryUrls: r.gallery_urls ?? [],
    impactBlurb: r.impact_blurb,
    eligibility: r.eligibility ?? [],
    sdgTags: r.sdg_tags ?? [],
    featured: r.featured,
    sortOrder: r.sort_order,
    published: r.published,
    seoTitle: r.seo_title,
    seoDescription: r.seo_description,
    seoOgImageUrl: r.seo_og_image_url,
  }
}

export async function fetchProgramsForDestination(
  destinationSlug: string,
): Promise<Program[]> {
  const sb = getSupabaseBrowser()
  if (!sb) return []
  const { data, error } = await sb
    .from('programs')
    .select('*')
    .eq('destination_slug', destinationSlug)
    .eq('published', true)
    .order('sort_order', { ascending: true })
    .order('title', { ascending: true })
  if (error || !data) return []
  return (data as ProgramRow[]).map(mapProgram)
}

export async function fetchProgramBySlug(
  slug: string,
): Promise<Program | null> {
  const sb = getSupabaseBrowser()
  if (!sb) return null
  const { data, error } = await sb
    .from('programs')
    .select('*')
    .eq('slug', slug)
    .eq('published', true)
    .maybeSingle()
  if (error || !data) return null
  return mapProgram(data as ProgramRow)
}

export async function fetchSiteSettings(): Promise<SiteSettings | null> {
  const sb = getSupabaseBrowser()
  if (!sb) return null
  const { data, error } = await sb
    .from('site_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle()
  if (error || !data) return null
  const navRaw = data.nav_items as unknown
  const nav = Array.isArray(navRaw)
    ? (navRaw as { label?: string; href?: string }[])
        .filter((n) => n.label && n.href)
        .map((n) => ({ label: n.label!, href: n.href! }))
    : []
  return {
    siteName: data.site_name,
    tagline: data.tagline,
    footerBlurb: data.footer_blurb,
    nav,
    defaultSeo: {
      title: data.default_seo_title,
      description: data.default_seo_description,
    },
    social: {
      facebook: data.social_facebook,
      instagram: data.social_instagram,
    },
  }
}

export async function fetchFaqs(): Promise<Faq[]> {
  const sb = getSupabaseBrowser()
  if (!sb) return []
  const { data, error } = await sb
    .from('faqs')
    .select('id, question, answer_markdown, sort_order')
    .eq('published', true)
    .order('sort_order', { ascending: true })
    .order('question', { ascending: true })
  if (error || !data) return []
  return data.map((r) => ({
    id: r.id,
    question: r.question,
    answerMarkdown: r.answer_markdown,
    sortOrder: r.sort_order,
  }))
}

export async function fetchBlogPosts(): Promise<BlogPost[]> {
  const sb = getSupabaseBrowser()
  if (!sb) return []
  const { data, error } = await sb
    .from('blog_posts')
    .select(
      'id, slug, title, excerpt, body_markdown, published_at, cover_image_url, seo_title, seo_description',
    )
    .eq('published', true)
    .order('published_at', { ascending: false })
  if (error || !data) return []
  return data.map((r) => ({
    id: r.id,
    slug: r.slug,
    title: r.title,
    excerpt: r.excerpt,
    bodyMarkdown: r.body_markdown,
    publishedAt: r.published_at,
    coverImageUrl: r.cover_image_url,
    seoTitle: r.seo_title,
    seoDescription: r.seo_description,
  }))
}

export async function fetchApprovedBlogComments(
  postId: string,
): Promise<BlogCommentPublic[]> {
  const sb = getSupabaseBrowser()
  if (!sb) return []
  const { data, error } = await sb
    .from('blog_comments')
    .select('id, author_name, body, created_at')
    .eq('blog_post_id', postId)
    .order('created_at', { ascending: true })
  if (error || !data) return []
  return data.map((r) => ({
    id: r.id as string,
    authorName: r.author_name as string,
    body: r.body as string,
    createdAt: r.created_at as string,
  }))
}

export async function fetchBlogPostBySlug(
  slug: string,
): Promise<BlogPost | null> {
  const sb = getSupabaseBrowser()
  if (!sb) return null
  const { data, error } = await sb
    .from('blog_posts')
    .select(
      'id, slug, title, excerpt, body_markdown, published_at, cover_image_url, seo_title, seo_description',
    )
    .eq('slug', slug)
    .eq('published', true)
    .maybeSingle()
  if (error || !data) return null
  return {
    id: data.id,
    slug: data.slug,
    title: data.title,
    excerpt: data.excerpt,
    bodyMarkdown: data.body_markdown,
    publishedAt: data.published_at,
    coverImageUrl: data.cover_image_url,
    seoTitle: data.seo_title,
    seoDescription: data.seo_description,
  }
}

export async function fetchAddonTours(): Promise<AddonTour[]> {
  const sb = getSupabaseBrowser()
  if (!sb) return []
  const { data, error } = await sb
    .from('addon_tours')
    .select(
      'id, slug, title, summary, duration_label, from_price, currency, image_url',
    )
    .eq('published', true)
    .order('sort_order', { ascending: true })
    .order('title', { ascending: true })
  if (error || !data) return []
  return data.map((r) => ({
    id: r.id,
    slug: r.slug,
    title: r.title,
    summary: r.summary,
    durationLabel: r.duration_label,
    fromPrice:
      r.from_price == null ? null : Number(r.from_price),
    currency: r.currency,
    imageUrl: r.image_url,
  }))
}

export function plainTextFromMarkdown(md: string | null | undefined): string {
  if (!md) return ''
  return md
    .replace(/^#+\s+/gm, '')
    .replace(/[*_`]/g, '')
    .replace(/\[(.*?)\]\([^)]*\)/g, '$1')
    .replace(/\n+/g, ' ')
    .trim()
    .slice(0, 2000)
}
