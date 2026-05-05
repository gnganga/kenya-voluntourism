import type { ReactNode } from 'react'

export type PageHeroVisual = 'home' | 'hub' | 'donate'

type Props = {
  imageUrl: string
  imageAlt: string
  eyebrow?: string
  title: ReactNode
  lead?: string
  children?: ReactNode
  /**
   * Art-directed crop & aspect ratio so photography matches the layout grid.
   * - home: tall on phones, wide cinematic on desktop (savanna horizon)
   * - hub: balanced destination header
   * - donate: low editorial band; tuned for hands / togetherness shots
   */
  visual?: PageHeroVisual
}

export function PageHero({
  imageUrl,
  imageAlt,
  eyebrow,
  title,
  lead,
  children,
  visual = 'hub',
}: Props) {
  return (
    <section
      className={`page-hero page-hero--visual-${visual}`}
      aria-label="Page introduction"
    >
      <div className="page-hero-media">
        <img
          src={imageUrl}
          alt={imageAlt}
          className="page-hero-img"
          width={1920}
          height={1080}
          decoding="async"
          fetchPriority="high"
        />
        <div className="page-hero-scrim" aria-hidden />
        <div className="page-hero-vignette" aria-hidden />
      </div>
      <div className="page-hero-inner">
        <div className="page-hero-copy">
          {eyebrow ? <p className="page-hero-eyebrow">{eyebrow}</p> : null}
          <h1 className="page-hero-title">{title}</h1>
          {lead ? <p className="page-hero-lead">{lead}</p> : null}
        </div>
        {children ? <div className="page-hero-actions">{children}</div> : null}
      </div>
    </section>
  )
}
