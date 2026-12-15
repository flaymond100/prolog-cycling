import { Link, useParams } from 'react-router-dom'
import { useLangT } from '../i18n/useLangT'
import { localizedPath } from '../i18n/routing'
import Seo from '../components/Seo'
import PartnerBand from '../components/PartnerBand'
import NotFound from './NotFound'
import { RIDERS, findRider, riderName } from '../data/riders'
import './Rider.css'

const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`

const STORY_QUESTIONS = ['bike', 'week', 'goals'] as const

/** /team/:slug — one rider's profile. Who she is, never performance numbers. */
function Rider() {
  const { slug } = useParams()
  const { t, lang } = useLangT()
  const rider = findRider(slug)
  if (!rider) return <NotFound />

  const name = riderName(rider)
  const to = (path: string) => localizedPath(lang, path)
  const handle = rider.instagram.startsWith('@') ? rider.instagram.slice(1) : null

  const facts = [
    { label: t('rider.livesIn'), value: rider.city },
    { label: t('rider.born'), value: String(rider.born) },
    { label: t('rider.ridesAs'), value: rider.speciality },
    { label: t('rider.offTheBike'), value: rider.offTheBike },
    {
      label: t('rider.instagram'),
      value: handle ? (
        <a href={`https://www.instagram.com/${handle}/`} target="_blank" rel="noopener noreferrer">
          {rider.instagram}
        </a>
      ) : (
        rider.instagram
      ),
    },
  ]

  return (
    <div className="page-rider">
      <Seo title={name} description={t('seo.rider.description', { name })} lang={lang} />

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
              <p className="rider-hero__quote">{rider.quote}</p>
            </div>
          </div>
          <div className="rider-hero__photo">
            {rider.photo ? (
              <img src={asset(rider.photo)} alt={t('rider.photoAlt', { name })} />
            ) : (
              <span className="rider-slot">{t('rider.photoToCome')}</span>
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
            {STORY_QUESTIONS.map((key) => (
              <div key={key} className="rider-story__qa">
                <h3>{t(`rider.questions.${key}`)}</h3>
                <p>{rider.story[key]}</p>
              </div>
            ))}
          </div>
          {/* The whole team, until each rider has a picture of her own here. */}
          <div className="rider-story__photo">
            <img src={asset('home/team-group.webp')} alt={t('rider.teamPhotoAlt')} loading="lazy" />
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
