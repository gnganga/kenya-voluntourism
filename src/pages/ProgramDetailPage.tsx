import { Link, useLoaderData } from 'react-router-dom'
import { JsonLd } from '../components/JsonLd'
import { MarkdownContent } from '../components/MarkdownContent'
import { PageSeo } from '../components/PageSeo'
import { fetchProgramBySlug } from '../lib/content'
import { getSiteUrl } from '../lib/siteUrl'
import type { Program } from '../types/content'

export async function programDetailLoader({
  params,
}: {
  params: { slug?: string }
}): Promise<{ program: Program }> {
  const slug = params.slug
  if (!slug) throw new Response('Not found', { status: 404 })
  const program = await fetchProgramBySlug(slug)
  if (!program) throw new Response('Not found', { status: 404 })
  return { program }
}

export function ProgramDetailPage() {
  const { program } = useLoaderData() as { program: Program }
  const slug = program.slug
  const site = getSiteUrl()
  const url = site ? `${site}/kenya/programs/${slug}` : undefined
  const og = program.seoOgImageUrl || program.heroImageUrl || undefined
  const title = program.seoTitle || program.title || 'Program'
  const desc =
    program.seoDescription || program.teaser || program.impactBlurb || ''

  const productLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: program.title,
    description: desc,
    url,
    offers: {
      '@type': 'Offer',
      priceCurrency: program.currency || 'USD',
      price: program.priceFrom,
      availability: 'https://schema.org/InStock',
    },
  }

  return (
    <>
      <PageSeo
        title={title}
        description={desc}
        path={`/kenya/programs/${slug}`}
        ogImage={og}
      />
      <JsonLd data={productLd} />

      <article className="program-detail">
        {program.heroImageUrl ? (
          <div className="program-hero-wrap">
            <img
              src={program.heroImageUrl}
              alt=""
              className="program-hero-img"
              loading="eager"
              decoding="async"
              width={1200}
              height={630}
            />
          </div>
        ) : null}
        <div className="layout-container">
        <header className="page-header">
          {program.sdgTags?.length ? (
            <ul className="tag-row" aria-label="Impact tags">
              {program.sdgTags.map((t) => (
                <li key={t} className="tag">
                  {t}
                </li>
              ))}
            </ul>
          ) : null}
          <h1 className="page-title">{program.title}</h1>
          <p className="page-meta">
            {program.location} · {program.durationMinWeeks}–
            {program.durationMaxWeeks} weeks · Ages {program.minAge ?? '18'}+
          </p>
          {program.startDatesNote ? (
            <p className="page-meta">
              <strong>Starts:</strong> {program.startDatesNote}
            </p>
          ) : null}
          {program.priceFrom != null ? (
            <p className="price-banner">
              From {program.currency || 'USD'} {program.priceFrom} / week
            </p>
          ) : null}
        </header>

        {program.teaser ? <p className="lead">{program.teaser}</p> : null}

        {program.galleryUrls.length > 0 ? (
          <section className="program-gallery" aria-label="Program gallery">
            <h2 className="program-gallery-title">Gallery</h2>
            <ul className="program-gallery-grid">
              {program.galleryUrls.map((src, i) => (
                <li key={`${src}-${i}`} className="program-gallery-item">
                  <img
                    src={src}
                    alt=""
                    className="program-gallery-img"
                    loading="lazy"
                    decoding="async"
                    width={800}
                    height={500}
                  />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section className="prose" aria-labelledby="about-heading">
          <h2 id="about-heading">About this program</h2>
          <MarkdownContent markdown={program.bodyMarkdown} />
        </section>

        {program.impactBlurb ? (
          <section className="impact-panel" aria-labelledby="impact-heading">
            <h2 id="impact-heading">Impact</h2>
            <p>{program.impactBlurb}</p>
          </section>
        ) : null}

        {program.eligibility?.length ? (
          <section aria-labelledby="elig-heading">
            <h2 id="elig-heading">Eligibility</h2>
            <ul className="bullet-list">
              {program.eligibility.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </section>
        ) : null}

        <div className="program-actions">
          <Link to={`/apply/${slug}`} className="btn btn-primary">
            Apply for this program
          </Link>
          <Link to="/kenya" className="program-back-link">
            ← All programs
          </Link>
        </div>
        </div>
      </article>
    </>
  )
}
