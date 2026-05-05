import { Link } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { PageSeo } from '../components/PageSeo'
import { JsonLd } from '../components/JsonLd'
import { getSiteUrl } from '../lib/siteUrl'
import { visitPlaces } from '../data/visitKenyaPlaces'

export function VisitIndexPage() {
  const base = getSiteUrl()
  const og = base ? `${base}/images/visit/maasai-mara.jpg` : undefined

  const breadcrumbLd = base
    ? {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${base}/` },
          { '@type': 'ListItem', position: 2, name: 'Explore Kenya', item: `${base}/visit` },
        ],
      }
    : null

  const itemListLd = base
    ? {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Kenya places to explore',
        numberOfItems: visitPlaces.length,
        itemListElement: visitPlaces.map((p, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: p.title,
          url: `${base}/visit/${p.slug}`,
        })),
      }
    : null

  return (
    <>
      <PageSeo
        title="Explore Kenya — travel guides for volunteers"
        description="First time in Kenya? Practical guides to Nairobi, Maasai Mara, Lake Naivasha, Hell’s Gate, Amboseli, and the coast—written for volunteers planning weekends off."
        path="/visit"
        ogImage={og}
        keywords="Kenya travel guide, Nairobi first visit, Maasai Mara safari, Lake Naivasha, Hell's Gate, Amboseli elephants, Kenya coast Mombasa, volunteer Kenya weekend"
      />
      {breadcrumbLd ? <JsonLd data={breadcrumbLd} /> : null}
      {itemListLd ? <JsonLd data={itemListLd} /> : null}

      <PageHero
        visual="hub"
        imageUrl="/images/visit/maasai-mara.jpg"
        imageAlt="Wide African savanna with scattered acacia trees"
        eyebrow="Before you pack"
        title="Explore Kenya between project days"
        lead="Honest, mobile-friendly guides for places volunteers actually talk about—city wildlife on your doorstep, Rift Valley weekends, classic safaris, and the Indian Ocean coast."
      >
        <Link to="/faq" className="btn btn-hero-outline">
          FAQ & planning
        </Link>
        <Link to="/kenya" className="btn btn-primary btn-hero">
          View programs
        </Link>
      </PageHero>

      <div className="layout-container">
      <p className="visit-hub-lead">
        We don’t sell tours—these pages help you <strong>visualise</strong> what a
        respectful, well-planned trip looks like. Always double-check{' '}
        <strong>fees, gates, and rules</strong> on official park and attraction
        websites before you travel.
      </p>

      <div className="visit-card-grid">
        {visitPlaces.map((p) => (
          <Link key={p.slug} to={`/visit/${p.slug}`} className="visit-card">
            <div className="visit-card-img-wrap">
              <img
                src={p.heroImage}
                alt=""
                className="visit-card-img"
                width={800}
                height={500}
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="visit-card-body">
              <h2 className="visit-card-title">{p.title}</h2>
              <p className="visit-card-blurb">{p.intro.slice(0, 140)}…</p>
              <span className="visit-card-cta">Read guide →</span>
            </div>
          </Link>
        ))}
      </div>
      </div>
    </>
  )
}
