/**
 * Google Tag Manager and Google Analytics, loaded only after the visitor says
 * yes in the consent banner (src/components/ConsentBanner.tsx). Nothing is
 * requested from Google before that, and never add these tags to index.html:
 * they would load without asking.
 */
declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

const GTM_ID = 'GTM-TRF5M399'
const GA_ID = 'G-EFB4XWQTCD'
const STORAGE_KEY = 'analytics-consent'

export type Consent = 'granted' | 'denied'

/** The visitor's saved choice, or null when they haven't been asked yet. */
export function savedConsent(): Consent | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return value === 'granted' || value === 'denied' ? value : null
  } catch {
    return null
  }
}

function addScript(src: string) {
  const script = document.createElement('script')
  script.async = true
  script.src = src
  document.head.appendChild(script)
}

/** Loads both tools once. The 'config' call also counts the current page. */
export function loadAnalytics() {
  if (window.gtag) return
  const dataLayer = (window.dataLayer = window.dataLayer ?? [])
  // Google's tag reads the `arguments` object itself, not an array.
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    dataLayer.push(arguments)
  }
  dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
  window.gtag('js', new Date())
  window.gtag('config', GA_ID)
  addScript(`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`)
  addScript(`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`)
}

/** Google Analytics sets its cookies on the highest domain it can. */
function deleteAnalyticsCookies() {
  const parts = location.hostname.split('.')
  const domains = ['', ...parts.map((_, i) => `; domain=.${parts.slice(i).join('.')}`)]
  for (const cookie of document.cookie.split('; ')) {
    const name = cookie.split('=')[0]
    if (!/^_g(a|id|at|cl)/.test(name)) continue
    for (const domain of domains) document.cookie = `${name}=; Max-Age=0; path=/${domain}`
  }
}

export function saveConsent(consent: Consent) {
  try {
    localStorage.setItem(STORAGE_KEY, consent)
  } catch {
    // Storage is blocked: the choice holds until the page is closed.
  }
  if (consent === 'granted') {
    loadAnalytics()
  } else if (window.gtag) {
    // Withdrawn: a loaded script can't be unloaded, so start the page afresh.
    deleteAnalyticsCookies()
    location.reload()
  }
}
