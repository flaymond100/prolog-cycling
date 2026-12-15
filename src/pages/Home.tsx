import { Fragment, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLangT } from '../i18n/useLangT'
import { localizedPath } from '../i18n/routing'
import Seo from '../components/Seo'
import Reveal from '../components/Reveal'
import NewsCard from '../components/NewsCard'
import PartnerBand from '../components/PartnerBand'
import { NEWS } from '../data/news'
import { RIDERS, riderName } from '../data/riders'
import { RACES, upcomingRaces } from '../data/races'
import { STAFF } from '../data/staff'
import { INSTAGRAM_URL, PAGE_READY } from '../data/site'
import './Home.css'

// From behold.so — connect @prologcycling there, create a 6-post feed, and
// swap this for the feed ID it gives you (Home is the only place it's used).
const BEHOLD_FEED_ID = 'FsioMwXSYgqlkWABzfyU'

const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`

function Home() {
  const { t, lang } = useLangT()
  const to = (path: string) => localizedPath(lang, path)
  // The rider hovered or focused in the name strip or pointed at in the group photo.
  const [activeRider, setActiveRider] = useState<string | null>(null)
  const spotted = RIDERS.filter((rider) => rider.hotspot)
  const latestNews = NEWS.slice(0, 3)
  const nextRaces = upcomingRaces().slice(0, 4)
  const dataPoints = t('home.data', { returnObjects: true }) as { title: string; body: string }[]
  const roadmap = t('home.roadmap', { returnObjects: true }) as { year: string; stage: string; text: string }[]

  return (
    <div className="page-home">
      <Seo title={t('seo.home.title')} description={t('seo.home.description')} lang={lang} />

      {/* ---------- Hero: group photo + the whole squad ---------- */}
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
          {/* Pointer-only extras over riders whose spot in the photo is
              confirmed (see riders.ts); the name strip is the accessible way in. */}
          {spotted.map((rider) => {
            const isOn = activeRider === rider.slug
            const spot = rider.hotspot!
            return (
              <Fragment key={rider.slug}>
                <span
                  className={`home-hero__hotspot${spot.front ? ' home-hero__hotspot--front' : ''}`}
                  style={{ left: `${spot.area.left}%`, top: `${spot.area.top}%` }}
                  onMouseEnter={() => setActiveRider(rider.slug)}
                  aria-hidden="true"
                />
                <span
                  className={`home-hero__tag${isOn ? ' is-on' : ''}`}
                  style={{ left: `${spot.label.left}%`, top: `${spot.label.top}%` }}
                  aria-hidden="true"
                >
                  {isOn ? riderName(rider) : rider.first}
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
              <p className="home-hero__hint">{t(spotted.length ? 'home.heroHintPhoto' : 'home.heroHint')}</p>
            </div>
          </div>
        </div>

        <ul className="home-riders" aria-label={t('home.ridersLabel', { count: RIDERS.length })}>
          {RIDERS.map((rider, i) => {
            const isOn = activeRider === rider.slug
            const content = (
              <>
                <span className="home-rider__photo" aria-hidden="true">
                  {rider.photo ? (
                    <img src={asset(rider.photo)} alt="" loading="lazy" />
                  ) : (
                    <span className="home-slot">{t('home.photoToCome')}</span>
                  )}
                </span>
                <span className="home-rider__first">{rider.first}</span>
                <span className="home-rider__surname">{rider.surname}</span>
              </>
            )
            const className = `home-rider${isOn ? ' is-on' : ''}${i % 2 ? ' home-rider--alt' : ''}`
            const highlight = {
              onMouseEnter: () => setActiveRider(rider.slug),
              onFocus: () => setActiveRider(rider.slug),
            }
            return (
              <li key={rider.slug}>
                {PAGE_READY.riderProfiles ? (
                  <Link to={to(`/team/${rider.slug}`)} className={className} {...highlight}>
                    {content}
                  </Link>
                ) : (
                  <span className={className}>{content}</span>
                )}
              </li>
            )
          })}
        </ul>
      </section>

      <PartnerBand />

      {/* ---------- Races: the next four (hidden once the season is over) ---------- */}
      {nextRaces.length > 0 && (
        <section className="home-band home-band--espresso">
          <div className="home-wrap home-stack">
            <div className="home-head">
              <h2 className="home-h2">{t('home.racesHeading')}</h2>
              {PAGE_READY.races && (
                <Link to={to('/races')} className="btn btn--gold">
                  {t('home.allRaces', { count: RACES.length })}
                </Link>
              )}
            </div>
            <ul className="home-races">
              {nextRaces.map((race, i) => {
                const content = (
                  <>
                    <span className="home-race__date">
                      <span className="home-race__day">{race.day}</span>
                      <span className="home-race__month">{race.month}</span>
                    </span>
                    <span className="home-race__where">
                      <span className="home-race__name">{race.name}</span>
                      <span className="home-race__place">{race.place}</span>
                    </span>
                  </>
                )
                const className = `home-race${i === 0 ? ' home-race--next' : ''}`
                return (
                  <li key={race.slug}>
                    <Reveal delay={i * 100} className="home-race-wrap">
                      {PAGE_READY.races ? (
                        <Link to={to(`/races?race=${race.slug}`)} className={className}>
                          {content}
                        </Link>
                      ) : (
                        <div className={className}>{content}</div>
                      )}
                    </Reveal>
                  </li>
                )
              })}
            </ul>
          </div>
        </section>
      )}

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
          <Link to={to('/partners/join')} className="btn btn--dark">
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
