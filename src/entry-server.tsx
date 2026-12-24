import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import './i18n/config'
import App from './App'
import RacesProvider from './components/RacesProvider'
import { fetchLiveRaces } from './data/live-races'
import { NEWS } from './data/news'
import { BUILT_IN_RACES, type Race } from './data/races'
import { RIDERS } from './data/riders'
import { HeadCollector, SITE_URL, type Head } from './data/seo'

/**
 * Used only by scripts/prerender.mjs at build time: renders each page to HTML
 * so search engines and link previews get real content without running the app.
 */

export { SITE_URL }

/** Every page of the site, without the /en prefix. A new page in App.tsx goes here too. */
export const PAGES: { path: string; lastmod?: string }[] = [
  { path: '' },
  { path: '/team' },
  ...RIDERS.map((rider) => ({ path: `/team/${rider.slug}` })),
  { path: '/races' },
  { path: '/partners' },
  { path: '/partners/join' },
  { path: '/news', lastmod: NEWS[0]?.date },
  ...NEWS.map((post) => ({ path: `/news/${post.slug}`, lastmod: post.date })),
  { path: '/contacts' },
  { path: '/join' },
  { path: '/imprint' },
  { path: '/privacy' },
]

/** The calendar as it is at build time: live if the dashboard answers. */
export async function loadRaces(): Promise<{ races: Race[]; live: boolean }> {
  const live = await fetchLiveRaces()
  return { races: live ?? BUILT_IN_RACES, live: live !== null }
}

export function render(url: string, races: Race[]): { html: string; head: Head } {
  let head: Head | undefined
  const html = renderToString(
    <HeadCollector.Provider value={(value) => (head = value)}>
      <StaticRouter location={url}>
        <RacesProvider initial={races}>
          <App />
        </RacesProvider>
      </StaticRouter>
    </HeadCollector.Provider>,
  )
  if (!head) throw new Error(`${url} rendered without a <Seo>`)
  return { html, head }
}
