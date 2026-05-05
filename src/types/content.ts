/** Public / UI shapes mapped from Supabase */

import type { StayPricingLine } from '../../shared/stayPricing'

export type Program = {
  id: string
  slug: string
  title: string
  destinationSlug: string
  location: string | null
  durationMinWeeks: number
  durationMaxWeeks: number
  startDatesNote: string | null
  minAge: number | null
  priceFrom: number | null
  currency: string
  stripePriceId: string | null
  teaser: string | null
  bodyMarkdown: string | null
  heroImageUrl: string | null
  galleryUrls: string[]
  impactBlurb: string | null
  eligibility: string[]
  sdgTags: string[]
  featured: boolean
  sortOrder: number
  published: boolean
  seoTitle: string | null
  seoDescription: string | null
  seoOgImageUrl: string | null
}

export type Faq = {
  id: string
  question: string
  answerMarkdown: string | null
  sortOrder: number
}

export type BlogPost = {
  id: string
  slug: string
  title: string
  excerpt: string | null
  bodyMarkdown: string | null
  publishedAt: string | null
  coverImageUrl: string | null
  seoTitle: string | null
  seoDescription: string | null
}

/** CMS / admin: same as public blog row plus draft flag */
export type BlogPostAdmin = BlogPost & {
  published: boolean
}

/** Public-safe comment (approved rows only on the site) */
export type BlogCommentPublic = {
  id: string
  authorName: string
  body: string
  createdAt: string
}

/** Admin moderation row */
export type BlogCommentModeration = BlogCommentPublic & {
  blogPostId: string
  postTitle: string
  postSlug: string
  approved: boolean
}

export type ApplicationRecord = {
  id: string
  createdAt: string
  programSlug: string
  programTitle: string | null
  email: string
  firstName: string
  lastName: string
  phone: string | null
  startPreference: string | null
  notes: string | null
  stayStartDate: string | null
  stayEndDate: string | null
  stayBillableDays: number | null
  stayFeeCents: number | null
  stayPricingBreakdown: StayPricingLine[] | null
  paymentStatus: string
  registrationAmountCents: number | null
  currency: string
  paymentProvider: string
  stripeCheckoutSessionId: string | null
  paypalOrderId: string | null
}

export type DonationRecord = {
  id: string
  createdAt: string
  donorEmail: string
  donorName: string | null
  amountCents: number
  currency: string
  designation: string
  programSlug: string | null
  programTitleSnapshot: string | null
  purposeNote: string | null
  paymentProvider: string
  providerReference: string | null
  paymentStatus: string
  receiptSentAt: string | null
}

export type AddonTour = {
  id: string
  slug: string | null
  title: string
  summary: string | null
  durationLabel: string | null
  fromPrice: number | null
  currency: string
  imageUrl: string | null
}

export type SiteSettings = {
  siteName: string
  tagline: string | null
  footerBlurb: string | null
  nav: { label: string; href: string }[]
  defaultSeo: { title: string | null; description: string | null }
  social: { facebook: string | null; instagram: string | null }
}
