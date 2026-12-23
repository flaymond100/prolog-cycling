import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import i18n, { type SupportedLanguage } from '../i18n/config'
import { localizedPath } from '../i18n/routing'
import { saveConsent, type Consent } from '../data/analytics'
import './ConsentBanner.css'

interface ConsentBannerProps {
  lang: SupportedLanguage
  /** Opened from "Cookie settings" in the footer: move the keyboard focus here. */
  takeFocus: boolean
  onClose: () => void
}

/** Asks before any analytics load. Both answers are equally easy to give. */
function ConsentBanner({ lang, takeFocus, onClose }: ConsentBannerProps) {
  const t = i18n.getFixedT(lang)
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    if (takeFocus) ref.current?.focus()
  }, [takeFocus])

  const answer = (consent: Consent) => {
    saveConsent(consent)
    onClose()
  }

  return (
    <section className="consent" aria-labelledby="consent-title" ref={ref} tabIndex={-1}>
      <div className="consent__text">
        <h2 id="consent-title">{t('consent.title')}</h2>
        <p>
          {t('consent.text')} <Link to={localizedPath(lang, '/privacy')}>{t('consent.privacyLink')}</Link>
        </p>
      </div>
      <div className="consent__actions">
        <button type="button" className="btn consent__btn" onClick={() => answer('denied')}>
          {t('consent.decline')}
        </button>
        <button type="button" className="btn consent__btn" onClick={() => answer('granted')}>
          {t('consent.accept')}
        </button>
      </div>
    </section>
  )
}

export default ConsentBanner
