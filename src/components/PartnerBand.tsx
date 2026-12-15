import { Link } from 'react-router-dom'
import { useLangT } from '../i18n/useLangT'
import { localizedPath } from '../i18n/routing'
import { MAIN_SPONSOR, PARTNERS } from '../data/partners'
import './PartnerBand.css'

const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`

/** Main sponsor + partner logos in one bordered strip (Home, Team). */
function PartnerBand() {
  const { t, lang } = useLangT()
  return (
    <section className="partner-band" aria-label={t('partnerBand.label')}>
      <div className="partner-band__frame">
        <Link to={localizedPath(lang, '/partners')} className="partner-band__main">
          <span>{t('partnerBand.mainSponsor')}</span>
          <img src={asset(MAIN_SPONSOR.logo)} alt={MAIN_SPONSOR.name} style={{ height: MAIN_SPONSOR.height }} />
        </Link>
        <ul className="partner-band__grid">
          {PARTNERS.map((partner) => (
            <li key={partner.name}>
              <img src={asset(partner.logo)} alt={partner.name} style={{ height: partner.height }} loading="lazy" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default PartnerBand
