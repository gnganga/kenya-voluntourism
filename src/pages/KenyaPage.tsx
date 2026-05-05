import { Link, useLoaderData } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { PageSeo } from '../components/PageSeo'
import { ProgramCard } from '../components/ProgramCard'
import { brandImagery } from '../lib/brandImagery'
import { fetchAddonTours, fetchProgramsForDestination } from '../lib/content'
import type { AddonTour, Program } from '../types/content'

export type KenyaLoaderData = { programs: Program[]; addons: AddonTour[] }

export async function kenyaLoader(): Promise<KenyaLoaderData> {
  const [programs, addons] = await Promise.all([
    fetchProgramsForDestination('kenya'),
    fetchAddonTours(),
  ])
  return { programs, addons }
}

export function KenyaPage() {
  const { programs, addons } = useLoaderData() as KenyaLoaderData

  return (
    <>
      <PageSeo
        title="Volunteer in Kenya"
        description="Teaching, childcare, conservation, and short specials in Nairobi and Lake Naivasha — ethical placements with clear pricing."
        path="/kenya"
      />

      <PageHero
        visual="hub"
        imageUrl={brandImagery.kenyaHubHero}
        imageAlt={brandImagery.kenyaHubHeroAlt}
        eyebrow="Destination · Kenya"
        title="Volunteer programs in Kenya"
        lead="Nairobi-based community projects with optional weekend safaris. Fees cover coordination, meals, accommodation, airport pickup, and in-country support."
      />

      <div className="layout-container">
      <section className="quick-facts quick-facts--card" aria-label="Quick facts">
        <h2 className="sr-only">Quick facts</h2>
        <ul className="facts-grid">
          <li>
            <span className="fact-label">Start dates</span>
            <span className="fact-value">Year-round</span>
          </li>
          <li>
            <span className="fact-label">Duration</span>
            <span className="fact-value">1–24 weeks</span>
          </li>
          <li>
            <span className="fact-label">Locations</span>
            <span className="fact-value">Nairobi · Naivasha</span>
          </li>
        </ul>
      </section>

      <section className="page-section">
        <h2 className="section-title">Programs</h2>
        {programs.length === 0 ? (
          <p className="config-hint">
            No published programs. Add them in <Link to="/admin/programs">Admin</Link>.
          </p>
        ) : null}
        <div className="program-grid">
          {programs.map((p) => (
            <ProgramCard key={p.id} program={p} />
          ))}
        </div>
      </section>

      <section className="page-section">
        <h2 className="section-title">Weekend add-ons</h2>
        <p className="section-intro">
          Book after placement confirmation. Prices indicative — final quote on
          request.
        </p>
        <ul className="addon-list">
          {addons.map((a) => (
            <li key={a.id} className="addon-card">
              <h3>{a.title}</h3>
              <p>{a.summary}</p>
              <p className="addon-meta">
                {a.durationLabel}
                {a.fromPrice != null
                  ? ` · from ${a.currency || 'USD'} ${a.fromPrice}`
                  : null}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="closing-note" aria-label="Next step">
        <p>
          Use the <strong>Apply</strong> button in the header when you&apos;re
          ready—we keep it in one place so checkout stays simple.
        </p>
      </section>
      </div>
    </>
  )
}
