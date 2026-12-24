import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import i18n, { type SupportedLanguage } from '../i18n/config'
import { localizedPath } from '../i18n/routing'
import { CONTACT_EMAIL, INSTAGRAM_URL, PAGE_READY } from '../data/site'
import { MAIN_SPONSOR } from '../data/partners'
import { savedConsent } from '../data/analytics'
import ConsentBanner from '../components/ConsentBanner'
import './RootLayout.css'

interface RootLayoutProps {
  lang: SupportedLanguage
}

const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`
const YEAR = new Date().getFullYear()

// Main nav, in design order. Pages still being built drop out until their
// PAGE_READY flag flips (see src/data/site.ts).
const NAV_ITEMS = [
  { key: 'team', path: '/team', ready: PAGE_READY.team },
  { key: 'races', path: '/races', ready: PAGE_READY.races },
  { key: 'news', path: '/news', ready: true },
  { key: 'partners', path: '/partners', ready: true },
  { key: 'contacts', path: '/contacts', ready: true },
].filter((item) => item.ready)

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="1" />
      <path d="M3 6.5 12 13 21 6.5" />
    </svg>
  )
}

function RootLayout({ lang }: RootLayoutProps) {
  const t = i18n.getFixedT(lang)
  const [menuOpen, setMenuOpen] = useState(false)
  // Shown until the visitor answers; 'settings' when reopened from the footer.
  const [consentOpen, setConsentOpen] = useState<false | 'first' | 'settings'>(() =>
    // Never in the pre-rendered page: it can't know the answer.
    import.meta.env.SSR || savedConsent() ? false : 'first',
  )
  const linkClass = ({ isActive }: { isActive: boolean }) => (isActive ? 'active' : '')
  const closeMenu = () => setMenuOpen(false)
  const { pathname, hash } = useLocation()
  const isFirstRender = useRef(true)
  const to = (path: string) => localizedPath(lang, path)

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  useEffect(() => {
    // The phone menu is hidden above 900px; close it there so the body
    // scroll lock doesn't outlive it.
    const wide = window.matchMedia('(min-width: 901px)')
    const onChange = () => wide.matches && setMenuOpen(false)
    wide.addEventListener('change', onChange)
    return () => wide.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    // Land on #section links (e.g. /team#staff); otherwise start at the top.
    const target = hash && document.getElementById(decodeURIComponent(hash.slice(1)))
    if (target) target.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash])

  useEffect(() => {
    // The 'config' call in data/analytics.ts only fires once, when analytics
    // load, so it already covers that pageview. Without consent there is no gtag.
    // Client-side route changes never reload the page, so every navigation
    // after that needs its own page_view event sent explicitly.
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    window.gtag?.('event', 'page_view', {
      page_path: pathname,
      page_location: window.location.href,
      page_title: document.title,
    })
  }, [pathname])

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="site-header__inner">
          <div className="header-left">
            <NavLink to={to('/')} end className="icon-box brand-box" onClick={closeMenu} aria-label={t('nav.brandAriaLabel')}>
              <img src={asset('brand/prolog-audare-header.png')} alt="Prolog Audare Cycling Team" />
            </NavLink>

            <button
              type="button"
              className={`icon-box menu-toggle${menuOpen ? ' is-open' : ''}`}
              aria-expanded={menuOpen}
              aria-controls="site-nav"
              aria-label={menuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>

          <nav className="header-nav" aria-label={t('nav.mainLabel')}>
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.key} to={to(item.path)} className={linkClass}>
                {t(`nav.${item.key}`)}
              </NavLink>
            ))}
          </nav>

          <div className="header-right">
            <Link to={to('/partners/join')} className="btn btn--gold header-cta" onClick={closeMenu}>
              {t('nav.partnerWithUs')}
            </Link>
            <NavLink to={to('/contacts')} className="icon-box contact-box" aria-label={t('nav.contactUs')} onClick={closeMenu}>
              <MailIcon />
            </NavLink>
          </div>
        </div>
      </header>

      {/* Phone menu: the hamburger opens this full-screen panel. */}
      <div id="site-nav" className={`site-menu${menuOpen ? ' is-open' : ''}`} inert={!menuOpen}>
        <nav className="site-menu__links" aria-label={t('nav.mainLabel')}>
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.key} to={to(item.path)} className={linkClass} onClick={closeMenu}>
              {t(`nav.${item.key}`)}
            </NavLink>
          ))}
        </nav>
        <div className="site-menu__actions">
          <Link to={to('/partners/join')} className="btn btn--gold" onClick={closeMenu}>
            {t('nav.partnerWithUs')}
          </Link>
          <Link to={to('/join')} className="btn" onClick={closeMenu}>
            {t('nav.waitingList')}
          </Link>
        </div>
        <div className="site-menu__sponsor">
          <span className="site-menu__sponsor-label">{t('nav.mainSponsor')}</span>
          <img src={asset(MAIN_SPONSOR.logo)} alt={MAIN_SPONSOR.name} />
          <span className="site-menu__sponsor-note">@prologcycling, Leipzig</span>
        </div>
      </div>

      <main className="site-content">
        <Outlet context={{ lang }} />
      </main>

      <footer className="site-footer">
        <div className="site-footer__inner">
          <div className="site-footer__cols">
            <div className="site-footer__brand">
              <img src={asset('brand/prolog-audare-footer.png')} alt="Prolog Audare Cycling Team" />
              <p>
                {t('footer.place')}
                <br />
                <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
              </p>
            </div>

            <div className="site-footer__col">
              <h2>{t('footer.teamHeading')}</h2>
              {PAGE_READY.team && <Link to={to('/team')}>{t('footer.riders')}</Link>}
              {PAGE_READY.team && <Link to={to('/team#staff')}>{t('footer.staff')}</Link>}
              {PAGE_READY.races && <Link to={to('/races')}>{t('footer.raceCalendar')}</Link>}
              <Link to={to('/join')}>{t('footer.waitingList')}</Link>
            </div>

            <div className="site-footer__col">
              <h2>{t('footer.followHeading')}</h2>
              <Link to={to('/news')}>{t('footer.news')}</Link>
              <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
                {t('footer.instagram')}
              </a>
              <Link to={to('/contacts')}>{t('footer.contactForm')}</Link>
            </div>

            <div className="site-footer__col">
              <h2>{t('footer.partnersHeading')}</h2>
              <Link to={to('/partners')}>{t('footer.ourPartners')}</Link>
              <Link to={to('/partners/join')}>{t('footer.becomePartner')}</Link>
            </div>

            {(PAGE_READY.imprint || PAGE_READY.privacy) && (
              <div className="site-footer__col">
                <h2>{t('footer.legalHeading')}</h2>
                {PAGE_READY.imprint && <Link to={to('/imprint')}>{t('footer.imprint')}</Link>}
                {PAGE_READY.privacy && <Link to={to('/privacy')}>{t('footer.privacy')}</Link>}
                <button type="button" className="site-footer__button" onClick={() => setConsentOpen('settings')}>
                  {t('footer.cookieSettings')}
                </button>
              </div>
            )}
          </div>

          <p className="site-footer__legal">
            &copy; {YEAR} Prolog Cycling. {t('footer.rights')}
          </p>
        </div>
      </footer>

      {consentOpen && (
        <ConsentBanner lang={lang} takeFocus={consentOpen === 'settings'} onClose={() => setConsentOpen(false)} />
      )}
    </div>
  )
}

export default RootLayout
