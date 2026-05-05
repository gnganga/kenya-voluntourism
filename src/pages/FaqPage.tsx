import { useLoaderData } from 'react-router-dom'
import { JsonLd } from '../components/JsonLd'
import { MarkdownContent } from '../components/MarkdownContent'
import { PageSeo } from '../components/PageSeo'
import { fetchFaqs, plainTextFromMarkdown } from '../lib/content'
import { getSiteUrl } from '../lib/siteUrl'
import type { Faq } from '../types/content'

const FAQ_DESCRIPTION =
  'Volunteer in Kenya FAQ: Nairobi placements, program fees, visas, safety, packing, short & long stays, healthcare observation, and ethical childcare & teaching — Acacia Abroad.'

const FAQ_KEYWORDS =
  'volunteer in Kenya, Kenya voluntourism, Nairobi volunteer program, volunteer Kenya FAQ, Kenya visa eTA, volunteer Africa safety, Maasai Mara weekend, Lake Naivasha volunteering'

export async function faqLoader(): Promise<{ faqs: Faq[] }> {
  const faqs = await fetchFaqs()
  return { faqs }
}

export function FaqPage() {
  const { faqs } = useLoaderData() as { faqs: Faq[] }
  const base = getSiteUrl()
  const ogImage = base ? `${base}/images/brand/kenya-hub-hero.jpg` : undefined

  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: plainTextFromMarkdown(f.answerMarkdown),
      },
    })),
  }

  const breadcrumbLd = base
    ? {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: `${base}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'FAQ',
            item: `${base}/faq`,
          },
        ],
      }
    : null

  return (
    <>
      <PageSeo
        title="Volunteer in Kenya — FAQ"
        description={FAQ_DESCRIPTION}
        path="/faq"
        ogImage={ogImage}
        keywords={FAQ_KEYWORDS}
      />
      <JsonLd data={faqLd} />
      {breadcrumbLd ? <JsonLd data={breadcrumbLd} /> : null}

      <div className="layout-container">
      <article className="faq-page">
        <header className="page-header faq-page-header">
          <p className="eyebrow">Planning your trip</p>
          <h1 className="page-title">
            Volunteer in Kenya — frequently asked questions
          </h1>
          <p className="page-lead">
            Fees, visas, safety, packing, short trips vs. long stays, and how we
            approach ethical placements in <strong>Nairobi</strong> and{' '}
            <strong>Naivasha</strong>. Straight answers—no fluff.
          </p>
        </header>

        <h2 className="sr-only">All questions</h2>
        <div className="faq-list">
          {faqs.map((f) => (
            <details key={f.id} className="faq-item">
              <summary>{f.question}</summary>
              <div className="faq-answer">
                <MarkdownContent markdown={f.answerMarkdown} />
              </div>
            </details>
          ))}
        </div>
      </article>
      </div>
    </>
  )
}
