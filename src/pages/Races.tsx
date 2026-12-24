import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useLangT } from '../i18n/useLangT'
import Seo from '../components/Seo'
import { raceSchema } from '../data/seo'
import { localizedPath } from '../i18n/routing'
import PartnerBand from '../components/PartnerBand'
import type { OrbitHover } from '../components/RaceOrbit3D'
import { KICKOFF_PHOTO, photoProps } from '../data/photos'
import { RACE_IMAGES, RACE_LOGOS, nextRaceIndex, raceStatus, racesIcs, type Race } from '../data/races'
import { useRaces } from '../hooks/useRaces'
import './Races.css'

// The 3D season road (Three.js) is only downloaded on wide screens.
const RaceOrbit3D = lazy(() => import('../components/RaceOrbit3D'))
const WIDE = '(min-width: 901px)'

const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`

/** True while the window is wide enough for the 3D scene. */
function useWide() {
  const [wide, setWide] = useState(() => !import.meta.env.SSR && window.matchMedia(WIDE).matches)
  useEffect(() => {
    const query = window.matchMedia(WIDE)
    const onChange = () => setWide(query.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])
  return wide
}

type Card = { i: number; x: number; y: number; below: boolean; align: 'start' | 'center' | 'end' }

/** The race photo, with the organiser's logo on a small plate when there is one. */
function RacePhoto({ race }: { race: Race }) {
  const logo = RACE_LOGOS[race.slug]
  // Until a race has its own photo: the riders at the kick-off (also on Home).
  const image = RACE_IMAGES[race.slug]
  return (
    <div className="races-photo">
      {image ? (
        <img src={asset(image)} alt="" />
      ) : (
        <img {...photoProps(KICKOFF_PHOTO)} sizes="440px" alt="" />
      )}
      {logo && <img className="races-photo__logo" src={asset(logo)} alt={`${race.name} logo`} />}
    </div>
  )
}

/** Keyed by the calendar's version: a newly loaded live calendar starts the page afresh. */
function Races() {
  const { races, version } = useRaces()
  return <RacesView key={version} races={races} />
}

function RacesView({ races }: { races: Race[] }) {
  const { t, lang } = useLangT()
  const [params] = useSearchParams()
  // ?race=<slug> (from Home's race cards) features that race; otherwise the next one.
  const [index, setIndex] = useState(() => {
    const i = races.findIndex((r) => r.slug === params.get('race'))
    return i === -1 ? nextRaceIndex(races) : i
  })
  const [card, setCard] = useState<Card | null>(null)
  // Close up on the selected race in the 3D scene, with its details beside it.
  const [zoomed, setZoomed] = useState(false)
  const heroRef = useRef<HTMLElement>(null)
  const bandRef = useRef<HTMLDivElement>(null)
  const backRef = useRef<HTMLButtonElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)
  const race = races[index]
  const icsHref = useMemo(() => `data:text/calendar;charset=utf-8,${encodeURIComponent(racesIcs(races))}`, [races])

  const go = (i: number) => setIndex((i + races.length) % races.length)

  /** Clicking a race in the scene selects it and zooms in on it. */
  const zoomTo = useCallback((i: number) => {
    setIndex(i)
    setZoomed(true)
  }, [])
  const unzoom = useCallback(() => setZoomed(false), [])

  /** Back to the whole season from the details panel; keyboard focus returns to the hero's arrows. */
  const backToSeason = useCallback(() => {
    const hadFocus = heroRef.current?.contains(document.activeElement)
    setZoomed(false)
    if (hadFocus) requestAnimationFrame(() => nextRef.current?.focus({ preventScroll: true }))
  }, [])

  // Picking a race from the list below brings the featured panel back into view.
  const pickFromList = (i: number) => {
    go(i)
    const hero = heroRef.current
    if (hero && hero.getBoundingClientRect().top < 0) {
      const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      hero.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' })
    }
  }

  const wide = useWide()
  const showDetail = wide && zoomed

  // The details panel takes focus as it opens; Escape closes it.
  useEffect(() => {
    if (!showDetail) return
    backRef.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && backToSeason()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [showDetail, backToSeason])

  /** Opens the flat card above or below a race in the 3D scene (which fills the hero). */
  const onHover = useCallback((hover: OrbitHover | null) => {
    const hero = heroRef.current
    if (!hover || !hero) return setCard(null)
    const { width, height } = hero.getBoundingClientRect()
    const align = hover.x < 180 ? 'start' : hover.x > width - 180 ? 'end' : 'center'
    // Below the race when there's room for the card, otherwise above it.
    setCard({ i: hover.index, x: hover.x, y: hover.y, below: hover.y + 270 < height, align })
  }, [])

  /** The text floats a little against the scene's lean, as its nearest layer. */
  const drift = (e: PointerEvent<HTMLElement>) => {
    const hero = heroRef.current
    if (!hero || e.pointerType !== 'mouse') return
    const r = hero.getBoundingClientRect()
    hero.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3))
    hero.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3))
  }
  const undrift = () => {
    heroRef.current?.style.setProperty('--px', '0')
    heroRef.current?.style.setProperty('--py', '0')
  }

  const statusLabel = (r: Race) => {
    const status = raceStatus(r)
    if (status.kind === 'upcoming') return t('races.daysToGo', { count: status.days })
    return status.kind === 'today' ? t('races.raceDay') : t('races.finished')
  }

  const dateLabel = (r: Race) => `${r.day} ${r.month}`
  const shown = card ? races[card.i] : null

  return (
    <div className="page-races">
      <Seo
        title={t('seo.races.title')}
        description={t('seo.races.description')}
        lang={lang}
        schema={races.map((r) => raceSchema(r, localizedPath(lang, '/races')))}
      />

      {/* ---------- Featured race + the 3D season road ----------
          On wide screens the Three.js scene fills the whole hero; the title and
          featured race float over it, and the road is framed into the empty
          band at the bottom. */}
      <section
        className={`races-hero${showDetail ? ' is-zoomed' : ''}`}
        ref={heroRef}
        onPointerMove={drift}
        onPointerLeave={undrift}
      >
        {wide && (
          <div className="races-orbit">
            <Suspense fallback={null}>
              <RaceOrbit3D
                races={races}
                selected={index}
                focused={zoomed}
                bandRef={bandRef}
                onSelect={zoomTo}
                onBackground={unzoom}
                onHover={onHover}
              />
            </Suspense>
          </div>
        )}

        <div className="races-wrap races-hero__inner">
          <div className="races-hero__head">
            <h1 className="races-hero__title">{t('races.title')}</h1>
            <div className="races-hero__arrows">
              <button type="button" onClick={() => go(index - 1)} aria-label={t('races.previous')}>
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M15 5 8 12l7 7" />
                </svg>
              </button>
              <button type="button" onClick={() => go(index + 1)} aria-label={t('races.next')} ref={nextRef}>
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>

          <div className="races-feature" aria-live={showDetail ? 'off' : 'polite'}>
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
                {race.facts && (
                  <>
                    <br />
                    {race.facts}
                  </>
                )}
              </p>
              <p className="races-feature__note">{race.note}</p>
            </div>
          </div>
        </div>

        <div className="races-hero__road" ref={bandRef} aria-hidden="true" />

        {/* Close up on a race: its details beside the P. The panel appears as
            the camera arrives, and again after each flight to another race. */}
        {showDetail && (
          <aside className="races-detail" aria-label={race.name}>
            <div className="races-detail__bar">
              <button type="button" className="races-detail__back" onClick={backToSeason} ref={backRef}>
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M15 5 8 12l7 7" />
                </svg>
                {t('races.backToSeason')}
              </button>
              <div className="races-detail__arrows">
                <button type="button" onClick={() => go(index - 1)} aria-label={t('races.previous')}>
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M15 5 8 12l7 7" />
                  </svg>
                </button>
                <button type="button" onClick={() => go(index + 1)} aria-label={t('races.next')}>
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="races-detail__body" key={race.slug} aria-live="polite">
              <RacePhoto race={race} />
              <div className="races-detail__date">
                <span className="races-detail__day">{race.day}</span>
                <span className="races-detail__month">{race.month}</span>
              </div>
              <span className="races-detail__status">{statusLabel(race)}</span>
              <h2>{race.name}</h2>
              <p className="races-detail__facts">
                {race.place}
                <br />
                {race.type}
                {race.facts && (
                  <>
                    <br />
                    {race.facts}
                  </>
                )}
              </p>
              <p className="races-detail__note">{race.note}</p>
            </div>
          </aside>
        )}

        {/* The hover card stays flat on top of the scene so it's always readable. */}
        {card && shown && !showDetail && (
          <div
            className={`races-card races-card--${card.align}${card.below ? ' races-card--below' : ''}`}
            style={{ left: card.x, top: card.y }}
            aria-hidden="true"
          >
            <RacePhoto race={shown} />
            <div className="races-card__body">
              <span className="races-card__date">
                {dateLabel(shown)} · {statusLabel(shown)}
              </span>
              <span className="races-card__name">{shown.name}</span>
              <span className="races-card__place">{shown.place}</span>
            </div>
          </div>
        )}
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
            {races.map((r, i) => (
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
