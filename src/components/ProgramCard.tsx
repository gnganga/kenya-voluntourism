import { Link } from 'react-router-dom'
import { brandImagery } from '../lib/brandImagery'
import type { Program } from '../types/content'

type Props = { program: Program }

export function ProgramCard({ program }: Props) {
  const slug = program.slug
  if (!slug) return null

  const price =
    program.priceFrom != null
      ? `From ${program.currency || 'USD'} ${program.priceFrom}/week`
      : 'Request quote'

  const imgSrc = program.heroImageUrl || brandImagery.programCardFallback
  const imgAlt = program.heroImageUrl
    ? `${program.title} — program photo`
    : brandImagery.programCardFallbackAlt

  return (
    <article className="program-card">
      <Link
        to={`/kenya/programs/${slug}`}
        className="program-card-media"
        aria-label={`View ${program.title}`}
      >
        <img
          src={imgSrc}
          alt={imgAlt}
          className="program-card-img"
          width={800}
          height={500}
          loading="lazy"
          decoding="async"
        />
      </Link>
      <div className="program-card-body">
        <div className="program-card-head">
          {program.sdgTags?.length ? (
            <ul className="tag-row" aria-label="Impact tags">
              {program.sdgTags.slice(0, 2).map((t) => (
                <li key={t} className="tag">
                  {t}
                </li>
              ))}
            </ul>
          ) : null}
          <h2 className="program-card-title">
            <Link to={`/kenya/programs/${slug}`}>{program.title}</Link>
          </h2>
          <p className="program-card-meta">
            {program.location} · {program.durationMinWeeks}–
            {program.durationMaxWeeks} wk
          </p>
        </div>
        <p className="program-card-teaser">{program.teaser}</p>
        <p className="program-card-price">{price}</p>
        <Link to={`/kenya/programs/${slug}`} className="btn btn-secondary">
          View program
        </Link>
      </div>
    </article>
  )
}
