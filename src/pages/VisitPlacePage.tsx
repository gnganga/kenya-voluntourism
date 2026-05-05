import { Link, useLoaderData } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { PageSeo } from '../components/PageSeo'
import { MarkdownContent } from '../components/MarkdownContent'
import { JsonLd } from '../components/JsonLd'
import { getVisitPlace, visitPlaces } from '../data/visitKenyaPlaces'
import { getSiteUrl } from '../lib/siteUrl'

export async function visitPlaceLoader({
  params,
}: {
  params: { slug?: string }
}): Promise<{ placeSlug: string }> {
  const slug = params.slug
  if (!slug || !getVisitPlace(slug)) {
    throw new Response('Not found', { status: 404 })
  }
  return { placeSlug: slug }
}

export function VisitPlacePage() {
  const { placeSlug } = useLoaderData() as { placeSlug: string }
  const place = getVisitPlace(placeSlug)!
  const base = getSiteUrl()
  const url = base ? `${base}/visit/${place.slug}` : undefined
  const og = base ? `${base.replace(/\/$/, '')}${place.heroImage}` : undefined

  const articleLd = url
    ? {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: place.seoTitle,
        description: place.seoDescription,
        url,
        image: og ? [og] : undefined,
      }
    : null

  const breadcrumbLd = base
    ? {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${base}/` },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Explore Kenya',
            item: `${base}/visit`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: place.title,
            item: url,
          },
        ],
      }
    : null

  const related = place.relatedSlugs
    .map((s) => visitPlaces.find((p) => p.slug === s))
    .filter(Boolean) as typeof visitPlaces

  return (
    <>
      <PageSeo
        title={place.seoTitle}
        description={place.seoDescription}
        path={`/visit/${place.slug}`}
        ogImage={og}
        keywords={`Kenya travel, ${place.title}, volunteer Kenya, ${place.slug.replace(/-/g, ' ')}`}
      />
      {articleLd ? <JsonLd data={articleLd} /> : null}
      {breadcrumbLd ? <JsonLd data={breadcrumbLd} /> : null}

      <article className="visit-page">
        <div className="layout-container">
          <Link to="/visit" className="visit-back">
            ← All places
          </Link>
        </div>

        <PageHero
          visual="hub"
          imageUrl={place.heroImage}
          imageAlt={place.heroAlt}
          eyebrow="Visitor guide"
          title={place.title}
          lead={place.intro}
        />

        <div className="layout-container">
        <nav className="visit-toolbar" aria-label="On this page">
          {place.sections.map((s) => (
            <a key={s.id} href={`#${s.id}`}>
              {s.heading}
            </a>
          ))}
        </nav>

        <div className="visit-layout">
          <div className="visit-main">
            {place.sections.map((s) => (
              <section key={s.id} id={s.id} className="visit-section">
                <h2>{s.heading}</h2>
                <MarkdownContent markdown={s.markdown} />
              </section>
            ))}
          </div>

          <aside className="visit-aside" aria-label="Quick reference">
            <ul className="visit-facts">
              {place.quickFacts.map((f) => (
                <li key={f.label}>
                  <span className="vf-label">{f.label}</span>
                  <span className="vf-value">{f.value}</span>
                </li>
              ))}
            </ul>
            <div className="visit-tips">
              <h3>First-timer tips</h3>
              <ul>
                {place.firstTimerTips.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
            {related.length ? (
              <div className="visit-related">
                <h3>Nearby ideas</h3>
                <ul>
                  {related.map((p) => (
                    <li key={p.slug}>
                      <Link to={`/visit/${p.slug}`}>{p.title}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </aside>
        </div>
        </div>
      </article>
    </>
  )
}
