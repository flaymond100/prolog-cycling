import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLangT } from '../i18n/useLangT'
import { localizedPath } from '../i18n/routing'
import Seo from '../components/Seo'
import {
  MAIN_SPONSOR,
  MAIN_SPONSOR_DARK_LOGO,
  MAIN_SPONSOR_STORY,
  PARTNERS,
  type KitSpot,
  type Partner,
} from '../data/partners'
import './OurPartners.css'

const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`

const ALL: Partner[] = [MAIN_SPONSOR, ...PARTNERS]

/** Room around a highlighted logo, in % of the drawing. */
const PAD = 1

const NUMBER_WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve']
const inWords = (n: number) => NUMBER_WORDS[n] ?? String(n)

/** /partners — who backs the team, and where they ride on the kit. The pitch
 *  for new partners lives at /partners/join (Partners.tsx). */
function OurPartners() {
  const { t, lang } = useLangT()
  const to = (path: string) => localizedPath(lang, path)
  const [selected, setSelected] = useState(MAIN_SPONSOR.key)
  const current = ALL.find((p) => p.key === selected) ?? MAIN_SPONSOR

  const kitRef = useRef<HTMLDivElement>(null)

  const select = (key: string) => {
    setSelected(key)
    // On phones the kit is above the list: bring it back so the answer is seen.
    const kit = kitRef.current
    if (kit && kit.getBoundingClientRect().top < 0) {
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      kit.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' })
    }
  }

  /** One kit drawing: everything dims except the selected partner's logos. The
   *  logos can be clicked too; the list is the accessible way to do the same. */
  const piece = (kind: KitSpot['on'], src: string, alt: string) => {
    const lit = current.spots.filter((spot) => spot.on === kind)
    const holes = lit.map((s) => {
      const [x, y, w, h] = [s.left - PAD, s.top - PAD, s.width + 2 * PAD, s.height + 2 * PAD]
      return `M${x} ${y}h${w}v${h}h${-w}z`
    })
    return (
      <div className={`op-kit__piece op-kit__piece--${kind}`}>
        <img src={asset(src)} alt={alt} />
        <svg className="op-kit__dim" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path fillRule="evenodd" d={`M-1 -1H101V101H-1z${holes.join('')}`} />
        </svg>
        <div aria-hidden="true">
          {ALL.flatMap((partner) =>
            partner.spots
              .filter((spot) => spot.on === kind)
              .map((spot, i) => (
                <button
                  key={`${partner.key}-${i}`}
                  type="button"
                  tabIndex={-1}
                  title={partner.name}
                  className={`op-kit__spot${partner.key === selected ? ' is-on' : ''}`}
                  style={{
                    left: `${spot.left - PAD}%`,
                    top: `${spot.top - PAD}%`,
                    width: `${spot.width + 2 * PAD}%`,
                    height: `${spot.height + 2 * PAD}%`,
                  }}
                  onClick={() => setSelected(partner.key)}
                />
              )),
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="page-our-partners">
      <Seo title={t('seo.ourPartners.title')} description={t('seo.ourPartners.description')} lang={lang} />

      {/* ---------- Intro ---------- */}
      <section className="op-band op-band--intro">
        <div className="op-wrap op-intro">
          <h1>{t('ourPartners.title')}</h1>
          <p>{t('ourPartners.intro', { brands: inWords(ALL.length) })}</p>
        </div>
      </section>

      {/* ---------- Main sponsor ---------- */}
      <section className="op-band op-band--sponsor">
        <div className="op-wrap op-sponsor">
          <div className="op-sponsor__logo">
            <img src={asset(MAIN_SPONSOR_DARK_LOGO)} alt={MAIN_SPONSOR.name} />
          </div>
          <div className="op-sponsor__text">
            <h2 className="op-h2 op-h2--small">{t('ourPartners.sponsorHeading')}</h2>
            <p>{t('ourPartners.sponsorText')}</p>
            <div className="op-buttons">
              <a href={MAIN_SPONSOR.url} target="_blank" rel="noopener" className="btn btn--dark">
                {t('ourPartners.visitSponsor')}
              </a>
              <Link to={to(MAIN_SPONSOR_STORY)} className="btn">
                {t('ourPartners.readStory')}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Find them on the kit ---------- */}
      <section className="op-band op-band--kit">
        <div className="op-wrap op-stack">
          <div className="op-head">
            <h2 className="op-h2">{t('ourPartners.kitHeading')}</h2>
            <p>{t('ourPartners.kitIntro')}</p>
          </div>
          <div className="op-kit">
            <div className="op-kit__drawings" ref={kitRef}>
              {piece('helmet', 'kit/helmet.webp', t('ourPartners.helmetAlt'))}
              <div className="op-kit__jersey">
                {piece('front', 'kit/jersey-front.webp', t('ourPartners.frontAlt'))}
                {piece('back', 'kit/jersey-back.webp', t('ourPartners.backAlt'))}
              </div>
            </div>
            <ul className="op-list">
              {ALL.map((partner) => {
                const isOn = partner.key === selected
                return (
                  <li key={partner.key}>
                    <button
                      type="button"
                      className={`op-list__item${isOn ? ' is-on' : ''}`}
                      onClick={() => select(partner.key)}
                      aria-pressed={isOn}
                    >
                      <span className="op-list__logo">
                        <img
                          src={asset(partner.key === MAIN_SPONSOR.key ? MAIN_SPONSOR_DARK_LOGO : partner.logo)}
                          alt=""
                        />
                      </span>
                      <span className="op-list__text">
                        <span className="op-list__name">{partner.name}</span>
                        <span>{partner.about}</span>
                      </span>
                      <span className="op-list__placement">{partner.placement}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
          <p className="visually-hidden" aria-live="polite">
            {t('ourPartners.selectedNote', { name: current.name, placement: current.placement })}
          </p>
        </div>
      </section>

      {/* ---------- Join ---------- */}
      <section className="op-band op-band--gold">
        <div className="op-wrap op-cta">
          <div className="op-cta__text">
            <h2 className="op-h2">{t('ourPartners.joinHeading')}</h2>
            <p>{t('ourPartners.joinText')}</p>
          </div>
          <div className="op-buttons">
            <Link to={to('/partners/join')} className="btn btn--dark">
              {t('ourPartners.seeOptions')}
            </Link>
            <Link to={to('/contacts')} className="btn">
              {t('ourPartners.talkToSimon')}
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

export default OurPartners
