import { Helmet } from 'react-helmet-async'
import { SITE_NAME } from '../lib/siteBrand'
import { getSiteUrl } from '../lib/siteUrl'

type Props = {
  title: string
  description?: string
  path?: string
  ogImage?: string
  /** Comma-separated keywords for discoverability (use sparingly; content quality matters more). */
  keywords?: string
  ogType?: string
}

export function PageSeo({
  title,
  description,
  path = '',
  ogImage,
  keywords,
  ogType = 'website',
}: Props) {
  const base = getSiteUrl()
  const url = base ? `${base}${path}` : undefined
  const fullTitle =
    title.includes(SITE_NAME) || title.includes('Acacia')
      ? title
      : `${title} | ${SITE_NAME}`

  return (
    <Helmet>
      <title>{fullTitle}</title>
      {description ? <meta name="description" content={description} /> : null}
      {keywords ? <meta name="keywords" content={keywords} /> : null}
      {url ? <link rel="canonical" href={url} /> : null}
      {url ? <meta property="og:url" content={url} /> : null}
      <meta property="og:type" content={ogType} />
      <meta property="og:title" content={fullTitle} />
      {description ? (
        <meta property="og:description" content={description} />
      ) : null}
      {ogImage ? <meta property="og:image" content={ogImage} /> : null}
      {ogImage ? <meta property="og:image:alt" content={fullTitle} /> : null}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      {description ? (
        <meta name="twitter:description" content={description} />
      ) : null}
      {ogImage ? <meta name="twitter:image" content={ogImage} /> : null}
    </Helmet>
  )
}
