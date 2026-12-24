import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLangT } from '../i18n/useLangT'
import { localizedPath } from '../i18n/routing'
import Seo from '../components/Seo'
import Reveal from '../components/Reveal'
import PartnerBand from '../components/PartnerBand'
import { TEAM_HERO_PHOTO, photoProps } from '../data/photos'
import { RIDERS, seasonAgeRange } from '../data/riders'
import { STAFF, STAFF_GROUPS } from '../data/staff'
import { PAGE_READY } from '../data/site'
import './Team.css'

const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`

const SECTIONS = ['riders', 'staff'] as const
type Section = (typeof SECTIONS)[number]

/** Which of the page's sections is in the middle of the screen, for the in-page tabs. */
function useCurrentSection(): Section {
  const [current, setCurrent] = useState<Section>('riders')
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setCurrent(entry.target.id as Section)
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    for (const id of SECTIONS) {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    }
    return () => observer.disconnect()
  }, [])
  return current
}

function Team() {
  const { t, lang } = useLangT()
  const current = useCurrentSection()
  const stats = [
    { value: String(RIDERS.length), label: t('team.statRiders') },
    { value: seasonAgeRange(), label: t('team.statAges') },
    { value: '2027', label: t('team.statSeason') },
  ]

  return (
    <div className="page-team">
      <Seo title={t('seo.team.title')} description={t('seo.team.description')} lang={lang} />

      {/* ---------- Hero ---------- */}
      <section className="team-hero">
        <img
          className="team-hero__photo"
          {...photoProps(TEAM_HERO_PHOTO)}
          sizes="100vw"
          alt={t('team.heroPhotoAlt')}
          fetchPriority="high"
        />
        <div className="team-hero__fade" aria-hidden="true" />
        <div className="team-hero__copy">
          <div className="team-wrap team-hero__copy-inner">
            <h1 className="team-hero__title">
              {t('team.titleLine1')}
              <br />
              <span>{t('team.titleLine2')}</span>
            </h1>
            <dl className="team-hero__stats">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <dt>{stat.label}</dt>
                  <dd>{stat.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* ---------- In-page tabs ---------- */}
      <nav className="team-tabs" aria-label={t('team.onThisPage')}>
        <div className="team-wrap team-tabs__inner">
          {SECTIONS.map((id) => (
            <a key={id} href={`#${id}`} className={current === id ? 'is-current' : undefined} aria-current={current === id ? 'location' : undefined}>
              {t(`team.tabs.${id}`)}
            </a>
          ))}
        </div>
      </nav>

      {/* ---------- Riders ---------- */}
      <section id="riders" className="team-band team-band--riders">
        <div className="team-wrap team-stack">
          <div className="team-intro">
            <h2 className="team-h2">{t('team.ridersHeading')}</h2>
            <p>{t('team.ridersIntro')}</p>
          </div>
          {/* No performance numbers on these cards or the profiles. */}
          <ul className="team-riders">
            {RIDERS.map((rider, i) => {
              const content = (
                <>
                  <span className="team-rider__photo">
                    {rider.photo ? (
                      <img {...photoProps(rider.photo)} sizes="(max-width: 720px) 50vw, 400px" alt="" loading="lazy" />
                    ) : (
                      <span className="team-slot">{t('team.photoToCome')}</span>
                    )}
                  </span>
                  <span className="team-rider__body">
                    <h3 className="team-rider__name">
                      {rider.first}
                      <br />
                      <span>{rider.surname}</span>
                    </h3>
                    <span className="team-rider__meta">
                      {rider.city}
                      <span className="team-rider__speciality">, {rider.speciality}</span>
                    </span>
                  </span>
                </>
              )
              return (
                <li key={rider.slug}>
                  <Reveal delay={(i % 4) * 80} className="team-rider-wrap">
                    {PAGE_READY.riderProfiles ? (
                      <Link to={localizedPath(lang, `/team/${rider.slug}`)} className={`team-rider${i % 2 ? ' team-rider--alt' : ''}`}>
                        {content}
                      </Link>
                    ) : (
                      <div className={`team-rider${i % 2 ? ' team-rider--alt' : ''}`}>{content}</div>
                    )}
                  </Reveal>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      {/* ---------- Waiting list ---------- */}
      <section className="team-band team-band--gold">
        <div className="team-wrap team-cta">
          <div className="team-cta__text">
            <h2 className="team-h2 team-h2--small">{t('team.joinHeading')}</h2>
            <p>{t('team.joinText')}</p>
          </div>
          <Link to={localizedPath(lang, '/join')} className="btn btn--dark">
            {t('team.joinButton')}
          </Link>
        </div>
      </section>

      {/* ---------- Staff ---------- */}
      <section id="staff" className="team-band team-band--staff">
        <div className="team-wrap team-stack team-stack--wide">
          <h2 className="team-h2">{t('team.staffHeading')}</h2>
          <div className="team-groups">
            {STAFF_GROUPS.map((group) => {
              const people = STAFF.filter((person) => person.group === group)
              return (
                <div key={group} className={`team-group${people.length > 1 ? ' team-group--wide' : ''}`}>
                  <h3 className="team-group__title">{t(`team.groups.${group}`)}</h3>
                  <div className="team-group__people">
                    {people.map((person, i) => (
                      <Reveal key={`${person.name}-${i}`} delay={i * 80}>
                        <article className="team-person">
                          <span className="team-person__photo">
                            {person.photo ? (
                              <img
                                src={asset(person.photo)}
                                alt={person.name}
                                loading="lazy"
                                style={person.focus ? { objectPosition: person.focus } : undefined}
                              />
                            ) : (
                              <span className="team-slot">{t('team.portrait')}</span>
                            )}
                          </span>
                          <div className="team-person__text">
                            <h4>{person.name}</h4>
                            <span className="team-person__role">{person.role}</span>
                            <p>{person.bio}</p>
                          </div>
                        </article>
                      </Reveal>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <PartnerBand />
    </div>
  )
}

export default Team
