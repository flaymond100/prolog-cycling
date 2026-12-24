import { useContext, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { HeadCollector, buildHead, type Head, type PageSeo } from '../data/seo'

function upsert(selector: string, create: () => HTMLElement): HTMLElement {
  const found = document.head.querySelector<HTMLElement>(selector)
  if (found) return found
  const el = create()
  document.head.appendChild(el)
  return el
}

function applyHead(head: Head) {
  document.title = head.title
  for (const { attr, key, content } of head.meta) {
    upsert(`meta[${attr}="${key}"]`, () => {
      const el = document.createElement('meta')
      el.setAttribute(attr, key)
      return el
    }).setAttribute('content', content)
  }
  if (head.canonical) {
    upsert('link[rel="canonical"]', () => {
      const el = document.createElement('link')
      el.setAttribute('rel', 'canonical')
      return el
    }).setAttribute('href', head.canonical)
  } else {
    document.head.querySelector('link[rel="canonical"]')?.remove()
  }
  upsert('script[type="application/ld+json"]', () => {
    const el = document.createElement('script')
    el.setAttribute('type', 'application/ld+json')
    return el
  }).textContent = head.jsonLd
}

/**
 * Sets a page's title, description, canonical, link preview and structured
 * data (built in src/data/seo.ts). While the site is being pre-rendered it
 * hands them to the build, which writes them into the page's HTML; in the
 * browser it keeps them up to date as the visitor moves between pages.
 */
function Seo(page: PageSeo) {
  const { pathname } = useLocation()
  const collect = useContext(HeadCollector)
  const head = buildHead(page, pathname)
  collect?.(head)

  // Compared as text: `head` is a new object on every render.
  const serialized = JSON.stringify(head)
  useEffect(() => applyHead(JSON.parse(serialized) as Head), [serialized])

  return null
}

export default Seo
