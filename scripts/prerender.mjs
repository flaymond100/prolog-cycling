// Last step of `pnpm run build`. GitHub Pages only serves files, so every page
// needs its own: without one it answers 404, which search engines drop.
// Writes into dist/:
//   en/<page>.html + en/<page>/index.html   each page, fully rendered
//   index.html                              Home (its canonical is /en)
//   <page>.html + <page>/index.html         redirects from the old addresses without /en
//   404.html                                the empty app, for any other address
//   sitemap.xml
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const ssr = path.join(root, 'dist-ssr')

const { PAGES, SITE_URL, loadRaces, render } = await import(pathToFileURL(path.join(ssr, 'entry-server.js')).href)

const template = await readFile(path.join(dist, 'index.html'), 'utf8')
const SEO_BLOCK = /<!-- seo:start[\s\S]*?seo:end -->/
const ROOT = '<div id="root"></div>'
if (!SEO_BLOCK.test(template) || !template.includes(ROOT)) {
  throw new Error('index.html lost its seo:start/seo:end markers or its empty #root')
}

const escape = (text) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const headHtml = (head) =>
  [
    `<title>${escape(head.title)}</title>`,
    ...(head.canonical ? [`<link rel="canonical" href="${escape(head.canonical)}" />`] : []),
    ...head.meta.map(({ attr, key, content }) => `<meta ${attr}="${key}" content="${escape(content)}" />`),
    `<script type="application/ld+json">${head.jsonLd}</script>`,
  ].join('\n    ')

// Replacements are functions so a "$" in the content stays a "$".
const page = (head, body) => template.replace(SEO_BLOCK, () => head).replace(ROOT, () => body)

async function write(file, content) {
  const target = path.join(dist, file)
  await mkdir(path.dirname(target), { recursive: true })
  await writeFile(target, content)
}

/** Answers both /a/b and /a/b/. */
async function writePage(url, content) {
  await write(`${url.slice(1)}.html`, content)
  await write(`${url.slice(1)}/index.html`, content)
}

const { races, live } = await loadRaces()
console.log(`prerender: ${races.length} races from the ${live ? 'live calendar' : 'built-in list'}`)

// The app starts from the same calendar the page was rendered with.
const racesJson = `<script type="application/json" id="build-races">${JSON.stringify(races).replace(/</g, '\\u003c')}</script>`

for (const { path: pagePath } of PAGES) {
  const url = `/en${pagePath}`
  const { html, head } = render(url, races)
  if (!head.canonical) throw new Error(`${url} rendered as "not found": is its route in App.tsx?`)
  const content = page(headHtml(head), `<div id="root">${html}</div>\n    ${racesJson}`)
  await writePage(url, content)

  if (pagePath === '') {
    await write('index.html', content)
  } else {
    await writePage(
      pagePath,
      `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>${escape(head.title)}</title>
    <link rel="canonical" href="${SITE_URL}${url}" />
    <script>location.replace('${url}' + location.search + location.hash)</script>
    <meta http-equiv="refresh" content="0; url=${url}" />
  </head>
  <body><a href="${url}">${escape(head.title)}</a></body>
</html>
`,
    )
  }
}

await write(
  '404.html',
  page('<title>PROLOG Cycling</title>\n    <meta name="robots" content="noindex" />', ROOT),
)

const urls = PAGES.map(
  ({ path: pagePath, lastmod }) =>
    `  <url>\n    <loc>${SITE_URL}/en${pagePath}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''}\n  </url>`,
)
await write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
)

await rm(ssr, { recursive: true, force: true })
console.log(`prerender: ${PAGES.length} pages, sitemap.xml and 404.html`)
