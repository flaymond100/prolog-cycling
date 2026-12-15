import { Link } from 'react-router-dom'
import { useLangT } from '../i18n/useLangT'
import { localizedPath } from '../i18n/routing'
import Seo from '../components/Seo'
import { JOIN_FORM_URL } from '../data/site'
import './Join.css'

/** /join — the waiting list. No design artboard exists for it; it follows the
 *  look of the other redesigned pages. Sign-ups still go to the Google Form. */
function Join() {
  const { t, lang } = useLangT()
  const steps = t('join.steps', { returnObjects: true }) as { title: string; body: string }[]

  return (
    <div className="page-join">
      <Seo title={t('seo.join.title')} description={t('seo.join.description')} lang={lang} />

      <section className="join-band join-band--intro">
        <div className="join-wrap join-intro">
          <h1>
            {t('join.titleLine1')}
            <br />
            <span>{t('join.titleLine2')}</span>
          </h1>
          <p>{t('join.intro')}</p>
          <div className="join-buttons">
            <a href={JOIN_FORM_URL} target="_blank" rel="noopener noreferrer" className="btn btn--gold">
              {t('join.formButton')}
              <span className="visually-hidden"> {t('join.opensNewTab')}</span>
            </a>
            <Link to={localizedPath(lang, '/team')} className="btn join-btn--light">
              {t('join.meetSquad')}
            </Link>
          </div>
          <p className="join-note">{t('join.formNote')}</p>
        </div>
      </section>

      <section className="join-band join-band--steps">
        <div className="join-wrap join-stack">
          <h2 className="join-h2">{t('join.stepsHeading')}</h2>
          <ol className="join-steps">
            {steps.map((step, i) => (
              <li key={step.title}>
                <span className="join-steps__num" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="join-band join-band--gold">
        <div className="join-wrap join-cta">
          <div className="join-cta__text">
            <h2 className="join-h2">{t('join.whoHeading')}</h2>
            <p>{t('join.whoText')}</p>
          </div>
          <a href={JOIN_FORM_URL} target="_blank" rel="noopener noreferrer" className="btn btn--dark">
            {t('join.formButton')}
            <span className="visually-hidden"> {t('join.opensNewTab')}</span>
          </a>
        </div>
      </section>
    </div>
  )
}

export default Join
