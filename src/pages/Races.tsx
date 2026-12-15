import { useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useLangT } from '../i18n/useLangT'
import Seo from '../components/Seo'
import PartnerBand from '../components/PartnerBand'
import { RACES, nextRaceIndex, raceStatus, racesIcs, seasonPosition, type Race } from '../data/races'
import './Races.css'

/** Month ticks along the timeline, April to September. */
const MONTHS = ['2027-04-01', '2027-05-01', '2027-06-01', '2027-07-01', '2027-08-01', '2027-09-01']

function Races() {
  const { t, lang } = useLangT()
  const [params] = useSearchParams()
  // ?race=<slug> (from Home's race cards) features that race; otherwise the next one.
  const [index, setIndex] = useState(() => {
    const i = RACES.findIndex((r) => r.slug === params.get('race'))
    return i === -1 ? nextRaceIndex() : i
  })
  const heroRef = useRef<HTMLElement>(null)
  const race = RACES[index]
  const icsHref = useMemo(() => `data:text/calendar;charset=utf-8,${encodeURIComponent(racesIcs())}`, [])

  const go = (i: number) => setIndex((i + RACES.length) % RACES.length)

  // Picking a race from the list below brings the featured panel back into view.
  const pickFromList = (i: number) => {
    go(i)
    const hero = heroRef.current
    if (hero && hero.getBoundingClientRect().top < 0) {
      const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      hero.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' })
    }
  }

  const statusLabel = (r: Race) => {
    const status = raceStatus(r)
    if (status.kind === 'upcoming') return t('races.daysToGo', { count: status.days })
    return status.kind === 'today' ? t('races.raceDay') : t('races.finished')
  }

  const monthName = (iso: string) =>
    new Intl.DateTimeFormat('en-GB', { month: 'long', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`))

  return (
    <div className="page-races">
      <Seo title={t('seo.races.title')} description={t('seo.races.description')} lang={lang} />

      {/* ---------- Featured race + timeline ---------- */}
      <section className="races-hero" ref={heroRef}>
        <div className="races-wrap races-hero__inner">
          <div className="races-hero__head">
            <h1 className="races-hero__title">{t('races.title')}</h1>
            <div className="races-hero__arrows">
              <button type="button" onClick={() => go(index - 1)} aria-label={t('races.previous')}>
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M15 5 8 12l7 7" />
                </svg>
              </button>
              <button type="button" onClick={() => go(index + 1)} aria-label={t('races.next')}>
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>

          <div className="races-feature" aria-live="polite">
            {/* Keyed so the date slides in again each time the race changes. */}
            <div className="races-feature__date" key={race.slug}>
              <span className="races-feature__day">{race.day}</span>
              <span className="races-feature__month">{race.month}</span>
            </div>
            <div className="races-feature__info">
              <span className="races-feature__status">{statusLabel(race)}</span>
              <h2>{race.name}</h2>
              <p className="races-feature__facts">
                {race.place}
                <br />
                {race.type}
                <br />
                {race.facts}
              </p>
              <p className="races-feature__note">{race.note}</p>
            </div>
          </div>

          <div className="races-timeline-scroll">
            <div className="races-timeline">
              <span className="races-timeline__line" aria-hidden="true" />
              {MONTHS.map((iso) => (
                <span key={iso} className="races-timeline__month" style={{ left: `${seasonPosition(iso)}%` }} aria-hidden="true">
                  {monthName(iso)}
                </span>
              ))}
              {RACES.map((r, i) => (
                <button
                  key={r.slug}
                  type="button"
                  className={`races-timeline__mark${i % 2 ? ' races-timeline__mark--down' : ''}${i === index ? ' is-on' : ''}`}
                  style={{ left: `${seasonPosition(r.start)}%` }}
                  onClick={() => go(i)}
                  aria-label={`${r.name}, ${r.day} ${r.month}`}
                  aria-pressed={i === index}
                >
                  <span className="races-timeline__num">{r.day.split('–')[0]}</span>
                  <span className="races-timeline__dot" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Every start ---------- */}
      <section className="races-band">
        <div className="races-wrap races-stack">
          <div className="races-head">
            <div className="races-head__text">
              <h2 className="races-h2">{t('races.listHeading')}</h2>
              <p>{t('races.listIntro')}</p>
            </div>
            <a href={icsHref} download="prolog-audare-races-2027.ics" className="btn btn--dark">
              {t('races.addToCalendar')}
            </a>
          </div>
          <ol className="races-list">
            {RACES.map((r, i) => (
              <li key={r.slug}>
                <button
                  type="button"
                  className={`races-row${i === index ? ' is-on' : ''}${raceStatus(r).kind === 'finished' ? ' is-finished' : ''}`}
                  onClick={() => pickFromList(i)}
                  aria-pressed={i === index}
                >
                  <span className="races-row__date">
                    <span className="races-row__day">{r.day}</span>
                    <span className="races-row__month">{r.month}</span>
                  </span>
                  <span className="races-row__what">
                    <span className="races-row__name">{r.name}</span>
                    <span className="races-row__place">{r.place}</span>
                  </span>
                  <span className="races-row__type">
                    {r.type}
                    <br />
                    <span>{r.facts}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <PartnerBand />
    </div>
  )
}

export default Races
