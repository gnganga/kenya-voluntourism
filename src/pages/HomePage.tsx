import {
  BadgeDollarSign,
  CircleHelp,
  Headphones,
  Heart,
  Lock,
  ShieldCheck,
} from 'lucide-react'
import { Link, useLoaderData, useRouteLoaderData } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { PageSeo } from '../components/PageSeo'
import { ProgramCard } from '../components/ProgramCard'
import { JsonLd } from '../components/JsonLd'
import { brandImagery } from '../lib/brandImagery'
import { fetchProgramsForDestination } from '../lib/content'
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE } from '../lib/siteBrand'
import { getSiteUrl } from '../lib/siteUrl'
import type { RootLoaderData } from '../layouts/RootLayout'
import type { Program } from '../types/content'

export type HomeLoaderData = { programs: Program[] }

export async function homeLoader(): Promise<HomeLoaderData> {
  const programs = await fetchProgramsForDestination('kenya')
  return { programs }
}

export function HomePage() {
  const { programs } = useLoaderData() as HomeLoaderData
  const root = useRouteLoaderData('root') as RootLoaderData | undefined
  const settings = root?.settings ?? null
  const featured = programs.filter((p) => p.featured).slice(0, 3)
  const site = getSiteUrl()

  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: settings?.siteName || SITE_NAME,
    description:
      settings?.defaultSeo?.description || settings?.tagline || SITE_DESCRIPTION,
    url: site || undefined,
  }

  return (
    <>
      <PageSeo
        title={settings?.defaultSeo?.title || SITE_NAME}
        description={
          settings?.defaultSeo?.description ||
          settings?.tagline ||
          SITE_DESCRIPTION
        }
        path="/"
      />
      <JsonLd data={orgJsonLd} />

      <PageHero
        visual="home"
        imageUrl={brandImagery.homeHero}
        imageAlt={brandImagery.homeHeroAlt}
        eyebrow="Volunteer · Kenya · Impact-first"
        title={settings?.tagline || SITE_TAGLINE}
        lead="Community-led placements, clear fees, safeguarding for childcare and teaching roles, and optional weekend safaris when you are off-project."
      >
        <Link to="/kenya" className="btn btn-primary btn-hero">
          Explore programs
        </Link>
        <Link to="/donate" className="btn btn-hero-outline">
          Donate
        </Link>
      </PageHero>

      <div className="layout-container">
      <section className="trust-strip trust-strip--elevated" aria-label="Trust highlights">
        <ul className="trust-list">
          <li>
            <BadgeDollarSign className="trust-list-icon" aria-hidden />
            Transparent program fees
          </li>
          <li>
            <Headphones className="trust-list-icon" aria-hidden />
            24/7 in-country support
          </li>
          <li>
            <ShieldCheck className="trust-list-icon" aria-hidden />
            Child-protection screening
          </li>
          <li>
            <Lock className="trust-list-icon" aria-hidden />
            Stripe-secured payments
          </li>
        </ul>
      </section>

      <section className="page-section">
        <div className="section-head">
          <h2 className="section-title">Featured Kenya programs</h2>
          <Link to="/kenya" className="section-link">
            View all
          </Link>
        </div>
        {programs.length === 0 ? (
          <p className="config-hint">
            No programs yet. Run <code>supabase db reset</code> or add content in{' '}
            <Link to="/admin/programs">Admin</Link>
            .
          </p>
        ) : null}
        <div className="program-grid">
          {featured.map((p) => (
            <ProgramCard key={p.id} program={p} />
          ))}
        </div>
      </section>

      <section className="home-dual-cta" aria-label="Support and questions">
        <Link to="/donate" className="home-dual-card home-dual-card--donate">
          <h3 className="home-dual-title">
            <Heart className="home-dual-title-icon" aria-hidden />
            Support communities
          </h3>
          <p className="home-dual-text">
            Donations fund materials, local partners, and safeguarding—beyond
            volunteer fees.
          </p>
          <span className="home-dual-link">Give today →</span>
        </Link>
        <Link to="/faq" className="home-dual-card home-dual-card--neutral">
          <h3 className="home-dual-title">
            <CircleHelp className="home-dual-title-icon" aria-hidden />
            Questions before you go?
          </h3>
          <p className="home-dual-text">
            Fees, safeguarding, visas, and what to pack—straight answers in our
            FAQ.
          </p>
          <span className="home-dual-link">Read FAQ →</span>
        </Link>
      </section>
      </div>
    </>
  )
}
