import { createContext } from 'react'
import type { SupportedLanguage } from '../i18n/config'
import { CONTACT_EMAIL, INSTAGRAM_URL } from './site'
import type { NewsPost } from './news'
import type { Race } from './races'
import { riderName, type Rider } from './riders'

/**
 * Everything search engines and link previews read about a page, worked out in
 * one place so the pre-rendered HTML (src/entry-server.tsx) and the running
 * app (src/components/Seo.tsx) can't drift apart.
 */

export const SITE_NAME = 'PROLOG Cycling'
export const TEAM_NAME = 'Prolog Audare Cycling Team'
export const SITE_URL = 'https://prolog-cycling.com'
const DEFAULT_IMAGE = 'og-image-audare.png'

const OG_LOCALES: Record<SupportedLanguage, string> = { en: 'en_US', de: 'de_DE' }

/** One schema.org object. */
export type Schema = Record<string, unknown>

export interface PageSeo {
  /** Shown as "{title} | PROLOG Cycling", unless it already names the team. */
  title: string
  description: string
  lang: SupportedLanguage
  /** Keep this page out of search results (e.g. the 404 page). */
  noindex?: boolean
  /** Link preview picture: a path under public/. */
  image?: string
  type?: 'website' | 'article' | 'profile'
  /** Structured data for this page, added to the team's own. */
  schema?: Schema[]
}

export interface Head {
  title: string
  /** Null on pages that stay out of search results. */
  canonical: string | null
  meta: { attr: 'name' | 'property'; key: string; content: string }[]
  /** JSON-LD, safe to put inside a <script> tag. */
  jsonLd: string
}

export const absoluteUrl = (path: string) => `${SITE_URL}/${path.replace(/^\//, '')}`

const TEAM_ID = `${SITE_URL}/#team`

const TEAM_SCHEMA: Schema = {
  '@type': 'SportsTeam',
  '@id': TEAM_ID,
  name: TEAM_NAME,
  alternateName: ['PROLOG Cycling', 'Prolog Cycling Team'],
  sport: 'Cycling',
  gender: 'https://schema.org/Female',
  url: absoluteUrl('/en'),
  logo: absoluteUrl('apple-touch-icon.png'),
  image: absoluteUrl('home/kickoff-group.webp'),
  email: CONTACT_EMAIL,
  location: {
    '@type': 'Place',
    name: 'Leipzig',
    address: { '@type': 'PostalAddress', addressLocality: 'Leipzig', addressCountry: 'DE' },
  },
  sameAs: [INSTAGRAM_URL],
}

const WEBSITE_SCHEMA: Schema = {
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: SITE_NAME,
  alternateName: TEAM_NAME,
  url: `${SITE_URL}/`,
  inLanguage: 'en',
  publisher: { '@id': TEAM_ID },
}

export function buildHead(page: PageSeo, pathname: string): Head {
  const title = /prolog/i.test(page.title) ? page.title : `${page.title} | ${SITE_NAME}`
  // GitHub Pages also answers with a trailing slash: one address per page.
  const url = absoluteUrl(pathname.replace(/\/+$/, ''))
  const image = absoluteUrl(page.image ?? DEFAULT_IMAGE)
  const graph = [TEAM_SCHEMA, WEBSITE_SCHEMA, ...(page.schema ?? [])]

  return {
    title,
    canonical: page.noindex ? null : url,
    meta: [
      { attr: 'name', key: 'description', content: page.description },
      { attr: 'name', key: 'robots', content: page.noindex ? 'noindex' : 'index, follow, max-image-preview:large' },
      { attr: 'property', key: 'og:type', content: page.type ?? 'website' },
      { attr: 'property', key: 'og:site_name', content: SITE_NAME },
      { attr: 'property', key: 'og:title', content: title },
      { attr: 'property', key: 'og:description', content: page.description },
      { attr: 'property', key: 'og:url', content: url },
      { attr: 'property', key: 'og:image', content: image },
      { attr: 'property', key: 'og:locale', content: OG_LOCALES[page.lang] },
      { attr: 'name', key: 'twitter:card', content: 'summary_large_image' },
      { attr: 'name', key: 'twitter:title', content: title },
      { attr: 'name', key: 'twitter:description', content: page.description },
      { attr: 'name', key: 'twitter:image', content: image },
    ],
    jsonLd: JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c'),
  }
}

/** Set only while pre-rendering: <Seo> hands its head over instead of touching the document. */
export const HeadCollector = createContext<((head: Head) => void) | null>(null)

/* ---------- Structured data per page ---------- */

export const breadcrumbs = (...steps: { name: string; path: string }[]): Schema => ({
  '@type': 'BreadcrumbList',
  itemListElement: steps.map((step, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: step.name,
    item: absoluteUrl(step.path),
  })),
})

export const riderSchema = (rider: Rider, path: string): Schema => ({
  '@type': 'ProfilePage',
  url: absoluteUrl(path),
  mainEntity: {
    '@type': 'Person',
    name: riderName(rider),
    givenName: rider.first,
    familyName: rider.surname,
    url: absoluteUrl(path),
    ...(rider.photo ? { image: absoluteUrl(rider.photo.src) } : {}),
    memberOf: { '@id': TEAM_ID },
  },
})

export const newsSchema = (post: NewsPost, path: string): Schema => ({
  '@type': 'NewsArticle',
  headline: post.title,
  description: post.summary,
  datePublished: post.date,
  image: absoluteUrl(post.cover ?? DEFAULT_IMAGE),
  mainEntityOfPage: absoluteUrl(path),
  inLanguage: 'en',
  author: { '@id': TEAM_ID },
  publisher: { '@id': TEAM_ID },
})

export const raceSchema = (race: Race, racesPath: string): Schema => ({
  '@type': 'SportsEvent',
  name: race.name,
  sport: 'Cycling',
  startDate: race.start,
  endDate: race.end ?? race.start,
  eventStatus: 'https://schema.org/EventScheduled',
  eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
  location: { '@type': 'Place', name: race.place, address: race.place },
  ...(race.note ? { description: race.note } : {}),
  url: `${absoluteUrl(racesPath)}?race=${encodeURIComponent(race.slug)}`,
  competitor: { '@id': TEAM_ID },
})
