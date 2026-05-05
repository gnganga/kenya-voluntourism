import { useLoaderData } from 'react-router-dom'
import { PageSeo } from '../components/PageSeo'
import { staticLegalPages } from '../data/staticLegal'

export async function legalLoader({
  params,
}: {
  params: { slug?: string }
}): Promise<{ slug: string; staticBody: string[]; title: string }> {
  const slug = params.slug || ''
  const stat = staticLegalPages[slug]
  if (!stat) throw new Response('Not found', { status: 404 })
  return {
    slug,
    staticBody: stat.body,
    title: stat.title,
  }
}

export function LegalPage() {
  const { slug, staticBody, title } = useLoaderData() as {
    slug: string
    staticBody: string[]
    title: string
  }

  return (
    <>
      <PageSeo title={title} description={title} path={`/legal/${slug}`} />
      <div className="layout-container">
      <article className="page prose">
        <h1>{title}</h1>
        {staticBody.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </article>
      </div>
    </>
  )
}
