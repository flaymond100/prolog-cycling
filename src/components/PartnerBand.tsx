import { useLangT } from '../i18n/useLangT'
import { MAIN_SPONSOR, MAIN_SPONSOR_DARK_LOGO, PARTNERS } from '../data/partners'
import './PartnerBand.css'

const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`

/** Keep in step with the `--partner-copies` CSS variable. */
const COPIES = 3

/**
 * All partner logos, Audare first, each linking to the partner's website, in one strip edge to edge across the window
 * (Home, Team), scrolling left in an endless loop. The strip is rendered
 * COPIES times side by side and the track slides by exactly one copy, so the
 * loop has no visible seam and no gap even on very wide screens (one copy is
 * about 1,900px). The extra copies are decorative only, hidden from screen
 * readers. Hovering or tabbing to a logo pauses the loop, and it stands still for visitors who
 * prefer reduced motion.
 */
function PartnerBand() {
  const { t } = useLangT()

  const partners = [{ ...MAIN_SPONSOR, logo: MAIN_SPONSOR_DARK_LOGO, height: 30 }, ...PARTNERS]

  const strip = (copy: boolean) => (
    <ul className="partner-band__strip" aria-hidden={copy || undefined}>
      {partners.map((partner) => (
        <li key={partner.key}>
          <a href={partner.url} target="_blank" rel="noopener" tabIndex={copy ? -1 : undefined}>
            <img src={asset(partner.logo)} alt={partner.name} style={{ height: partner.height }} />
            <span className="visually-hidden"> {t('partnerBand.newTab')}</span>
          </a>
        </li>
      ))}
    </ul>
  )

  return (
    <section className="partner-band" aria-label={t('partnerBand.label')}>
      <div className="partner-band__frame">
        <div className="partner-band__track">
          {Array.from({ length: COPIES }, (_, i) => (
            <div key={i} className="partner-band__copy">
              {strip(i > 0)}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default PartnerBand
