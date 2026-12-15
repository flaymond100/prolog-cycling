import { Fragment, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLangT } from '../i18n/useLangT'
import { localizedPath } from '../i18n/routing'
import Seo from '../components/Seo'
import Reveal from '../components/Reveal'
import NewsCard from '../components/NewsCard'
import { NEWS } from '../data/news'
import { RIDERS } from '../data/riders'
import { RACES, RACE_COUNT } from '../data/races'
import { STAFF } from '../data/staff'
import { MAIN_SPONSOR, PARTNERS } from '../data/partners'
import { INSTAGRAM_URL, PAGE_READY } from '../data/site'
import './Home.css'

// From behold.so — connect @prologcycling there, create a 6-post feed, and
// swap this for the feed ID it gives you (Home is the only place it's used).
const BEHOLD_FEED_ID = 'FsioMwXSYgqlkWABzfyU'

const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`

function Home() {
  const { t, lang } = useLangT()
  const to = (path: string) => localizedPath(lang, path)
  // The rider picked in the name strip or pointed at in the group photo.
  const [activeRider, setActiveRider] = useState<string | null>(null)
  const latestNews = NEWS.slice(0, 3)
  const dataPoints = t('home.data', { returnObjects: true }) as { title: string; body: string }[]
  const roadmap = t('home.roadmap', { returnObjects: true }) as { year: string; stage: string; text: string }[]

  return (
    <div className="page-home">
      <Seo title={t('seo.home.title')} description={t('seo.home.description')} lang={lang} />

      {/* ---------- Hero: group photo + all twelve riders ---------- */}
      <section className="home-hero">
        <div className="home-hero__photo">
          <img
            src={asset('home/kickoff-group.webp')}
            alt={t('home.heroPhotoAlt')}
            width={2080}
            height={1203}
            fetchPriority="high"
          />
          <div className="home-hero__fade" aria-hidden="true" />
          {/* Pointer-only extras: the name strip below is the accessible way in. */}
          {RIDERS.map((rider) => {
            if (!rider.hotspot) return null
            const isOn = activeRider === rider.number
            return (
              <Fragment key={rider.number}>
                <span
                  className={`home-hero__hotspot${rider.hotspot.front ? ' home-hero__hotspot--front' : ''}`}
                  style={{ left: `${rider.hotspot.area.left}%`, top: `${rider.hotspot.area.top}%` }}
                  onMouseEnter={() => setActiveRider(rider.number)}
                  aria-hidden="true"
                />
                <span
                  className={`home-hero__tag${isOn ? ' is-on' : ''}`}
                  style={{ left: `${rider.hotspot.label.left}%`, top: `${rider.hotspot.label.top}%` }}
                  aria-hidden="true"
                >
                  {rider.number}
                  {isOn && ` ${rider.name}`}
                </span>
              </Fragment>
            )
          })}
        </div>

        <div className="home-hero__copy">
          <div className="home-wrap home-hero__copy-inner">
            <h1 className="home-hero__title">
              {t('home.heroTitleLine1')}
              <br />
              <span>{t('home.heroTitleLine2')}</span>
            </h1>
            <div className="home-hero__text">
              <p>{t('home.heroText')}</p>
              <p className="home-hero__hint">{t('home.heroHint')}</p>
            </div>
          </div>
        </div>

        {/* Toggle buttons for now; they become links once rider profiles exist
            (PAGE_READY.riderProfiles). */}
        <ul className="home-riders" aria-label={t('home.ridersLabel')}>
          {RIDERS.map((rider, i) => {
            const isOn = activeRider === rider.number
            return (
              <li key={rider.number}>
                <button
                  type="button"
                  className={`home-rider${isOn ? ' is-on' : ''}${i % 2 ? ' home-rider--alt' : ''}`}
                  aria-pressed={isOn}
                  onMouseEnter={() => setActiveRider(rider.number)}
                  onFocus={() => setActiveRider(rider.number)}
                  onClick={() => setActiveRider(rider.number)}
                >
                  <span className="home-rider__photo" aria-hidden="true">
                    {rider.photo ? (
                      <img src={asset(rider.photo)} alt="" loading="lazy" />
                    ) : (
                      <span className="home-slot">{t('home.photoToCome')}</span>
                    )}
                  </span>
                  <span className="home-rider__number">{rider.number}</span>
                  <span className="home-rider__name">{rider.name}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      {/* ---------- Partner logos ---------- */}
      <section className="home-partners" aria-label={t('home.partnersLabel')}>
        <div className="home-wrap home-partners__frame">
          <Link to={to('/partners')} className="home-partners__main">
            <span>{t('home.mainSponsor')}</span>
            <img src={asset(MAIN_SPONSOR.logo)} alt={MAIN_SPONSOR.name} style={{ height: MAIN_SPONSOR.height }} />
          </Link>
          <ul className="home-partners__grid">
            {PARTNERS.map((partner) => (
              <li key={partner.name}>
                <img src={asset(partner.logo)} alt={partner.name} style={{ height: partner.height }} loading="lazy" />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- Races ---------- */}
      <section className="home-band home-band--espresso">
        <div className="home-wrap home-stack">
          <div className="home-head">
            <h2 className="home-h2">{t('home.racesHeading')}</h2>
            {PAGE_READY.races && (
              <Link to={to('/races')} className="btn btn--gold">
                {t('home.allRaces', { count: RACE_COUNT })}
              </Link>
            )}
          </div>
          <ul className="home-races">
            {RACES.map((race, i) => (
              <li key={race.name}>
                <Reveal delay={i * 100} className={`home-race${i === 0 ? ' home-race--next' : ''}`}>
                  <span className="home-race__date">
                    <span className="home-race__day">{race.day}</span>
                    <span className="home-race__month">{race.month}</span>
                  </span>
                  <span className="home-race__where">
                    <span className="home-race__name">{race.name}</span>
                    <span className="home-race__place">{race.place}</span>
                  </span>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- How the team works ---------- */}
      <section className="home-band home-band--blue">
        <div className="home-wrap home-stack">
          <h2 className="home-h2">{t('home.dataHeading')}</h2>
          <div className="home-data">
            {dataPoints.map((point, i) => (
              <Reveal key={point.title} delay={i * 100} className="home-data__item">
                <h3>{point.title}</h3>
                <p>{point.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Staff ---------- */}
      <section className="home-band home-band--alt">
        <div className="home-wrap home-stack">
          <div className="home-head">
            <h2 className="home-h2">{t('home.staffHeading')}</h2>
            {PAGE_READY.team && (
              <Link to={to('/team#staff')} className="btn">
                {t('home.meetStaff')}
              </Link>
            )}
          </div>
          <ul className="home-staff">
            {STAFF.map((person, i) => (
              <li key={`${person.name}-${i}`}>
                <Reveal delay={i * 80} className="home-person">
                  <span className="home-person__photo">
                    {person.photo ? (
                      <img src={asset(person.photo)} alt="" loading="lazy" />
                    ) : (
                      <span className="home-slot">{t('home.portrait')}</span>
                    )}
                  </span>
                  <span className="home-person__name">{person.name}</span>
                  <span className="home-person__role">{person.role}</span>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- News (hidden while there are no posts) ---------- */}
      {latestNews.length > 0 && (
        <section className="home-band home-band--news" id="news">
          <div className="home-wrap home-stack">
            <div className="home-head">
              <h2 className="home-h2">{t('home.newsHeading')}</h2>
              <Link to={to('/news')} className="btn">
                {t('home.allNews')}
              </Link>
            </div>
            <div className="home-news">
              {latestNews.map((post, i) => (
                <Reveal key={post.slug} delay={i * 100}>
                  <NewsCard post={post} lang={lang} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------- Roadmap ---------- */}
      <section className="home-band home-band--roadmap">
        <div className="home-wrap home-stack">
          <h2 className="home-h2">{t('home.roadmapHeading')}</h2>
          <Reveal>
            <ol className="home-roadmap">
              {roadmap.map((step, i) => (
                <li key={step.year} className={`home-roadmap__step home-roadmap__step--${i + 1}`}>
                  <span className="home-roadmap__year">{step.year}</span>
                  <span className="home-roadmap__stage">{step.stage}</span>
                  <span className="home-roadmap__text">{step.text}</span>
                  {i === 0 && <span className="home-roadmap__now">{t('home.weAreHere')}</span>}
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      {/* ---------- Partner call to action ---------- */}
      <section className="home-band home-band--gold">
        <div className="home-wrap home-cta">
          <div className="home-cta__text">
            <h2 className="home-h2">{t('home.jerseyHeading')}</h2>
            <p>{t('home.jerseyText')}</p>
          </div>
          <Link to={to('/partners')} className="btn btn--dark">
            {t('home.becomePartner')}
          </Link>
        </div>
      </section>

      {/* ---------- Instagram ---------- */}
      <section className="home-band home-band--instagram" id="instagram">
        <div className="home-wrap home-stack">
          <div className="home-head">
            <h2 className="home-h2 home-h2--handle">{t('home.instagramHeading')}</h2>
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="btn">
              {t('home.followUs')}
            </a>
          </div>
          <behold-widget feed-id={BEHOLD_FEED_ID} />
        </div>
      </section>
    </div>
  )
}

export default Home
