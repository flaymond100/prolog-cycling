import { useMemo, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useLangT } from '../i18n/useLangT'
import Seo from '../components/Seo'
import PartnerBand from '../components/PartnerBand'
import {
  RACES,
  RACE_IMAGE_PLACEHOLDER,
  nextRaceIndex,
  raceStatus,
  racesIcs,
  seasonPosition,
  type Race,
} from '../data/races'
import './Races.css'

const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`

/* ---------- The season orbit, in 3D ----------
 * A ring lies on a floor tilted away from the viewer (CSS 3D, see
 * .races-orbit__floor). The season runs along its far half: 1 April on the
 * left, high summer at the back, 1 October on the right; the near half is
 * drawn faintly. Races stand on the ring as planets, and the browser's
 * perspective makes the far ones smaller.
 * Floor coordinates: the SVG's viewBox is -100…100 each way; planets are
 * placed in % of the floor. */
const RADIUS = 80 // orbit radius in floor units (of 200)

/** Angle on the ring: π at 1 April (left), π/2 mid-season (far), 0 at 1 October (right). */
const angleOf = (iso: string) => Math.PI * (1 - seasonPosition(iso) / 100)
const polar = (phi: number, r: number) => ({ x: r * Math.cos(phi), y: -r * Math.sin(phi) })

const MONTHS = ['04', '05', '06', '07', '08', '09'] as const
const TICKS = [...MONTHS, '10'].map((m) => angleOf(`2027-${m}-01`))
/** Month names stand just inside the ring, mid-month, in % of the floor. */
const MONTH_LABELS = MONTHS.map((m) => {
  const iso = `2027-${m}-15`
  const p = polar(angleOf(iso), RADIUS - 12)
  return { iso, x: 50 + p.x / 2, y: 50 + p.y / 2 }
})

/** Races a few days apart are split onto the inside and outside of the ring
 *  so their planets don't stand on top of each other. */
const PLANETS = RACES.map((race, i) => {
  const daysTo = (other?: Race) =>
    other ? Math.abs(Date.parse(other.start) - Date.parse(race.start)) / 86_400_000 : Infinity
  const shift = daysTo(RACES[i - 1]) <= 3 ? -5 : daysTo(RACES[i + 1]) <= 3 ? 5 : 0
  const phi = angleOf(race.start)
  const p = polar(phi, RADIUS + shift)
  // 0 at the near ends of the arc, 1 at the far back.
  return { x: 50 + p.x / 2, y: 50 + p.y / 2, far: Math.sin(phi) }
})

type Card = { i: number; x: number; y: number; below: boolean; align: 'start' | 'center' | 'end' }

function Races() {
  const { t, lang } = useLangT()
  const [params] = useSearchParams()
  // ?race=<slug> (from Home's race cards) features that race; otherwise the next one.
  const [index, setIndex] = useState(() => {
    const i = RACES.findIndex((r) => r.slug === params.get('race'))
    return i === -1 ? nextRaceIndex() : i
  })
  const [card, setCard] = useState<Card | null>(null)
  const heroRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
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

  /** Opens the flat (2D) card next to a planet, wherever perspective put it on screen. */
  const showCard = (i: number, planet: HTMLElement) => {
    const stage = stageRef.current
    if (!stage) return
    const s = stage.getBoundingClientRect()
    const p = planet.getBoundingClientRect()
    const x = p.left + p.width / 2 - s.left
    const y = p.top + p.height / 2 - s.top
    const align = x < 180 ? 'start' : x > s.width - 180 ? 'end' : 'center'
    setCard({ i, x, y, below: y < s.height * 0.45, align })
  }

  /** A slight tilt towards the pointer, so the depth reads. */
  const tilt = (e: PointerEvent<HTMLDivElement>) => {
    const stage = stageRef.current
    if (!stage || e.pointerType !== 'mouse') return
    const s = stage.getBoundingClientRect()
    stage.style.setProperty('--px', ((e.clientX - s.left) / s.width - 0.5).toFixed(3))
    stage.style.setProperty('--py', ((e.clientY - s.top) / s.height - 0.5).toFixed(3))
  }
  const untilt = () => {
    stageRef.current?.style.setProperty('--px', '0')
    stageRef.current?.style.setProperty('--py', '0')
  }

  const statusLabel = (r: Race) => {
    const status = raceStatus(r)
    if (status.kind === 'upcoming') return t('races.daysToGo', { count: status.days })
    return status.kind === 'today' ? t('races.raceDay') : t('races.finished')
  }

  const monthName = (iso: string) =>
    new Intl.DateTimeFormat('en-GB', { month: 'long', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`))

  const dateLabel = (r: Race) => `${r.day} ${r.month}`
  const shown = card ? RACES[card.i] : null

  return (
    <div className="page-races">
      <Seo title={t('seo.races.title')} description={t('seo.races.description')} lang={lang} />

      {/* ---------- Featured race + 3D orbit ---------- */}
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
        </div>

        <div className="races-orbit" ref={stageRef} onPointerMove={tilt} onPointerLeave={untilt}>
          <div className="races-orbit__scene">
            <div className="races-orbit__floor">
              {/* Painted flat on the floor, so it all foreshortens with it. */}
              <svg className="races-orbit__paint" viewBox="-100 -100 200 200" aria-hidden="true">
                <defs>
                  <radialGradient id="races-floor-fade" cx="0" cy="0" r="100" gradientUnits="userSpaceOnUse">
                    <stop offset="0.35" className="races-orbit__fade-in" />
                    <stop offset="1" className="races-orbit__fade-out" />
                  </radialGradient>
                  <mask id="races-floor-mask">
                    <rect x="-100" y="-100" width="200" height="200" fill="url(#races-floor-fade)" />
                  </mask>
                </defs>
                <g className="races-orbit__grid" mask="url(#races-floor-mask)">
                  {[20, 40, 60, 98].map((r) => (
                    <circle key={r} r={r} />
                  ))}
                  {Array.from({ length: 12 }, (_, i) => {
                    const a = (i * Math.PI) / 6
                    return <line key={i} x1="0" y1="0" x2={98 * Math.cos(a)} y2={98 * Math.sin(a)} />
                  })}
                </g>
                <circle className="races-orbit__ring" r={RADIUS} />
                <path className="races-orbit__season" d={`M ${-RADIUS} 0 A ${RADIUS} ${RADIUS} 0 0 1 ${RADIUS} 0`} />
                {TICKS.map((phi, i) => {
                  const a = polar(phi, RADIUS - 4)
                  const b = polar(phi, RADIUS + 4)
                  return <line key={i} className="races-orbit__tick" x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
                })}
              </svg>

              {MONTH_LABELS.map((m) => (
                <span key={m.iso} className="races-orbit__month" style={{ left: `${m.x}%`, top: `${m.y}%` }} aria-hidden="true">
                  {monthName(m.iso)}
                </span>
              ))}

              <ul className="races-orbit__planets" aria-label={t('races.orbitLabel')}>
                {RACES.map((r, i) => {
                  const p = PLANETS[i]
                  const isOn = i === index
                  return (
                    <li
                      key={r.slug}
                      className={`races-planet${isOn ? ' is-on' : ''}`}
                      style={{ left: `${p.x}%`, top: `${p.y}%`, '--far': p.far } as CSSProperties}
                    >
                      <span className="races-planet__shadow" aria-hidden="true" />
                      {/* Stands up off the floor, facing the viewer. */}
                      <span className="races-planet__stand">
                        <span className="races-planet__day" aria-hidden="true">
                          {r.day.split('–')[0]}
                        </span>
                        <button
                          type="button"
                          className="races-planet__body"
                          onClick={() => go(i)}
                          onPointerEnter={(e) => showCard(i, e.currentTarget)}
                          onPointerLeave={() => setCard(null)}
                          onFocus={(e) => showCard(i, e.currentTarget)}
                          onBlur={() => setCard(null)}
                          aria-pressed={isOn}
                          aria-label={`${r.name}, ${dateLabel(r)}, ${r.place}`}
                        />
                        <span className="races-planet__stem" aria-hidden="true" />
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>

          {/* The hover card stays flat on top of the scene so it's always readable.
              The planet's button label already says all of this. */}
          {card && shown && (
            <div
              className={`races-card races-card--${card.align}${card.below ? ' races-card--below' : ''}`}
              style={{ left: card.x, top: card.y }}
              aria-hidden="true"
            >
              <img src={asset(shown.image ?? RACE_IMAGE_PLACEHOLDER)} alt="" />
              <div className="races-card__body">
                <span className="races-card__date">
                  {dateLabel(shown)} · {statusLabel(shown)}
                </span>
                <span className="races-card__name">{shown.name}</span>
                <span className="races-card__place">{shown.place}</span>
              </div>
            </div>
          )}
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
