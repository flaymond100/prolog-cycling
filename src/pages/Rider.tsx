import { Link, useParams } from 'react-router-dom'
import { useLangT } from '../i18n/useLangT'
import { localizedPath } from '../i18n/routing'
import Seo from '../components/Seo'
import { breadcrumbs, riderSchema } from '../data/seo'
import PartnerBand from '../components/PartnerBand'
import NotFound from './NotFound'
import { TEAM_PHOTO, photoProps } from '../data/photos'
import { PHOTO_DAY, RIDERS, findRider, riderName } from '../data/riders'
import './Rider.css'

const STORY_QUESTIONS = ['team', 'season', 'funFact', 'more'] as const

/** /team/:slug — one rider's profile. Who she is, never performance numbers. */
function Rider() {
  const { slug } = useParams()
  const { t, lang } = useLangT()
  const rider = findRider(slug)
  if (!rider) return <NotFound />

  const name = riderName(rider)
  const to = (path: string) => localizedPath(lang, path)

  const facts = [
    { label: t('rider.from'), value: rider.city },
    ...(rider.livesIn ? [{ label: t('rider.livesIn'), value: rider.livesIn }] : []),
    { label: t('rider.born'), value: String(rider.born) },
    { label: t('rider.offTheBike'), value: rider.offTheBike },
    { label: t('rider.ridingSince'), value: rider.ridingSince },
  ]

  return (
    <div className="page-rider">
      <Seo
        title={name}
        description={t('seo.rider.description', { name, city: rider.city.replace(/^Near /, 'near ') })}
        lang={lang}
        type="profile"
        image={rider.photo?.src}
        schema={[
          riderSchema(rider, to(`/team/${rider.slug}`)),
          breadcrumbs({ name: t('nav.team'), path: to('/team') }, { name, path: to(`/team/${rider.slug}`) }),
        ]}
      />

      {/* ---------- Hero ---------- */}
      <section className="rider-hero">
        <div className="rider-wrap rider-hero__inner">
          <div className="rider-hero__text">
            <Link to={to('/team#riders')} className="rider-hero__back">
              {t('rider.back')}
            </Link>
            <div className="rider-hero__name">
              <h1>
                {rider.first}
                <br />
                <span>{rider.surname}</span>
              </h1>
              <p className="rider-hero__quote">“{rider.quote}”</p>
            </div>
          </div>
          <div className="rider-hero__photo">
            {rider.cutout ? (
              <img
                {...photoProps(rider.cutout)}
                sizes="(max-width: 720px) 90vw, 520px"
                alt={t('rider.photoAlt', { name })}
                fetchPriority="high"
              />
            ) : (
              <div className="rider-hero__mark">
                <span>{t(PHOTO_DAY ? 'rider.photoComing' : 'rider.photoToCome', { date: PHOTO_DAY })}</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ---------- Facts ---------- */}
      <section className="rider-facts-band">
        <dl className="rider-wrap rider-facts">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ---------- Her story ---------- */}
      <section className="rider-band rider-band--story">
        <div className="rider-wrap rider-story">
          <div className="rider-story__text">
            <h2 className="rider-h2">{t('rider.storyHeading')}</h2>
            {STORY_QUESTIONS.filter((key) => rider.story[key]).map((key) => (
              <div key={key} className="rider-story__qa">
                <h3>{t(`rider.questions.${key}`)}</h3>
                <p>{rider.story[key]}</p>
              </div>
            ))}
          </div>
          {/* Her second picture, or the whole team while she has none. */}
          <div className={`rider-story__photo${rider.storyPhoto ? ' rider-story__photo--own' : ''}`}>
            {rider.storyPhoto ? (
              <img
                {...photoProps(rider.storyPhoto)}
                sizes="(max-width: 1100px) 100vw, 640px"
                alt={t('rider.photoAlt', { name })}
                loading="lazy"
              />
            ) : (
              <img
                {...photoProps(TEAM_PHOTO)}
                // Wider than its box: the photo fills the height and the sides are cropped.
                sizes="(max-width: 720px) 720px, 1300px"
                alt={t('rider.teamPhotoAlt')}
                loading="lazy"
              />
            )}
          </div>
        </div>
      </section>

      {/* ---------- The whole squad ---------- */}
      <section className="rider-band rider-band--squad">
        <div className="rider-wrap rider-stack">
          <div className="rider-head">
            <h2 className="rider-h2">{t('rider.squadHeading')}</h2>
            <Link to={to('/team#riders')} className="btn btn--gold">
              {t('rider.seeStartList')}
            </Link>
          </div>
          <ul className="rider-squad" aria-label={t('rider.squadLabel', { count: RIDERS.length })}>
            {RIDERS.map((other) => {
              const isCurrent = other.slug === rider.slug
              return (
                <li key={other.slug}>
                  <Link
                    to={to(`/team/${other.slug}`)}
                    className={`rider-squad__item${isCurrent ? ' is-current' : ''}`}
                    aria-current={isCurrent ? 'page' : undefined}
                  >
                    <span className="rider-squad__first">{other.first}</span>
                    <span className="rider-squad__surname">{other.surname}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      <PartnerBand />
    </div>
  )
}

export default Rider
