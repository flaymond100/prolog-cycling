import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLangT } from '../i18n/useLangT'
import { localizedPath } from '../i18n/routing'
import Seo from '../components/Seo'
import {
  MAIN_SPONSOR,
  MAIN_SPONSOR_DARK_LOGO,
  MAIN_SPONSOR_STORY,
  PARTNERS,
  type KitPiece,
  type Partner,
} from '../data/partners'
import './OurPartners.css'

const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`

const ALL: Partner[] = [MAIN_SPONSOR, ...PARTNERS]

const NUMBER_WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve']
const inWords = (n: number) => NUMBER_WORDS[n] ?? String(n)

/** /partners — who backs the team, and where they ride on the kit. The pitch
 *  for new partners lives at /partners/join (Partners.tsx). */
function OurPartners() {
  const { t, lang } = useLangT()
  const to = (path: string) => localizedPath(lang, path)
  const [selected, setSelected] = useState(MAIN_SPONSOR.key)
  const current = ALL.find((p) => p.key === selected) ?? MAIN_SPONSOR

  /** The kit drawing with boxes around the selected partner's logos. */
  const piece = (kind: KitPiece, src: string, alt: string) => (
    <div className={`op-kit__piece op-kit__piece--${kind}`}>
      <img src={asset(src)} alt={alt} />
      {current.marks
        .filter((mark) => mark.piece === kind)
        .map((mark, i) => (
          <span
            key={i}
            className="op-kit__mark"
            style={{ left: `${mark.left}%`, top: `${mark.top}%`, width: `${mark.width}%`, height: `${mark.height}%` }}
            aria-hidden="true"
          />
        ))}
    </div>
  )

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
              {MAIN_SPONSOR.url && (
                <a href={MAIN_SPONSOR.url} target="_blank" rel="noopener noreferrer" className="btn btn--dark">
                  {t('ourPartners.visitSponsor')}
                </a>
              )}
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
            <div className="op-kit__drawings">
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
                      onClick={() => setSelected(partner.key)}
                      aria-pressed={isOn}
                    >
                      <span className="op-list__logo">
                        <img
                          src={asset(partner.key === MAIN_SPONSOR.key ? MAIN_SPONSOR_DARK_LOGO : partner.logo)}
                          alt=""
                          style={{ height: Math.round(partner.height * 0.9) }}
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
