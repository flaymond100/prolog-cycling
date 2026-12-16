# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Business context

`STRATEGY.md` (gitignored — local only, not in the public repo) summarizes the team's sponsor pitch deck: positioning, roadmap through 2032, partnership tiers/pricing, and the people involved. Read it before writing site copy or anything that should reflect the team's actual stage and strategy rather than generic placeholder content. `src/pages/Partners.tsx` (route `/partners/join`, "Partner With Us") is the public version of this pitch — exact sponsorship pricing was deliberately left out of it (tiers/benefits only, pricing via "enquire") even though `STRATEGY.md` has the real numbers. `Home.tsx` teases it with a stepped roadmap ("Six years. One breakaway.") and a gold "Become a partner" band linking to `/partners/join`. `/partners` itself is `src/pages/OurPartners.tsx`: who already backs the team, with an interactive kit diagram (where each logo sits on the jersey and helmet) driven by `src/data/partners.ts`.

## What this is

Marketing/landing site for **Prolog Cycling**, a women's competitive UCI cycling team. Single-page-app style site (React Router, client-side only, no backend) deployed to GitHub Pages at the custom domain `prolog-cycling.com`. The 2027 squad is complete; recruitment continues through the waiting list at `/join` (which hands off to a Google Form).

## Redesign in progress

The site is being rebuilt page by page from the claude.ai design canvas "PROLOG website: team, staff and partners proposal" (artifact `a18c4a2d-1844-4ac0-b17f-045032c6914b`; Home = `Main.dc.html` + `MobileHome.dc.html`, phone menu = `MobileMenu.dc.html`, sitemap = `Sitemap.dc.html`). Done: shell (header, phone menu, footer), Home, Team (`/team`, `Team.dc.html` + `MobileTeam.dc.html`), rider profiles (`/team/:slug`, `Rider.dc.html` + `MobileRider.dc.html`), Races (`/races`, `Races.dc.html` + `MobileRaces.dc.html`; `?race=<slug>` features a race; "Add to my calendar" downloads an .ics generated from `races.ts`). On wide screens the design's flat timeline is replaced, at the team's request, by a Three.js scene (`src/components/RaceOrbit3D.tsx`, lazy-loaded so only the Races page on wide screens downloads Three.js) that fills the whole Races hero, with the title and featured race floating over it (the road is framed into the empty `.races-hero__road` band at the bottom via a camera view offset; the sky gradient and horizon-coloured fog are drawn in the scene so there is no seam). The season is a gold road drawn like a stage elevation profile: it enters at the left edge (1 April), climbs over uneven hills to a summit in July far back, and descends out of the right edge (1 October), with a faint gold curtain under it. The timeline is deliberately stretched (`EVEN` in `RaceOrbit3D.tsx`): races are pulled most of the way towards even spacing along the road and the month names follow the same stretch, so the large markers never overlap and each race still sits in its month. The camera keeps a fixed horizontal field of view, so the road's width doesn't change with the band's height; each race stands on it as an extruded Prolog "P" built from `public/Prolog_Logo_Print_Black.svg` (silver, the selected one gold and slowly turning). Hovering a race shows a flat 2D card (image, date, name, place) positioned from the scene; clicking selects it. The canvas is decorative for assistive tech: the race list and previous/next buttons offer the same choices. The camera leans with the pointer; motion stops for reduced motion. Colours come from the CSS tokens at runtime. The hero background is colour/shadow gradients only (no stars or sky). Each race can set `image` in `races.ts`; until then `public/races/placeholder.svg` is used. Below 900px the orbit is hidden and the list does the picking. Partners split (`/partners` = `OurPartners.tsx` from `Partners.dc.html`; the pitch moved to `/partners/join`; "Partner with us" / "Become a partner" links go to the pitch). Also done (no artboard; built in the same style): the waiting list (`/join`, `Join.tsx` — explains the list and links to the Google Form, which is now only linked from there) and Imprint / Privacy (`/imprint`, `/privacy`, `Legal.tsx` rendering `src/content/legal/*.md`). The legal texts are drafts: `[bracketed]` placeholders for the team's legal details, plus notes that analytics currently load without a consent banner and that Archivo still comes from Google Fonts — both need resolving and a legal check before launch. Not built: the canvas's "Launch phase: rider reveal" artboard (`Reveal.dc.html`). A new page flips its flag in `PAGE_READY` (`src/data/site.ts`) if it has one, and adds its URL to `public/sitemap.xml`. The partner logo strip is the shared `src/components/PartnerBand.tsx` (used on Home and Team): full width, every logo (Audare first, no separate main-sponsor block) in equal white cells, scrolling left in an endless CSS loop (three copies; pauses on hover; still for reduced motion). `RootLayout` scrolls to `#section` targets on navigation, so links like `/team#staff` work. Design images are downloaded into `public/` (`brand/`, `home/`, `partners/`, `riders/`, `staff/`).

Content rules for the redesign: the 2027 squad is **11 riders** (real names in `src/data/riders.ts`, listed by surname; the design's jersey numbers were dropped on purpose). Rider details not yet supplied (city, speciality, job, Instagram, quote, story answers) stay `[Placeholder]`. Store only a rider's birth year, never the full date of birth (public repo). The cut-out portraits `public/riders/01–09.webp` and the group-photo hotspots are **not matched to names yet** — only set a rider's `photo`/`hotspot` once the team confirms who is who; never infer it from the images. **Never publish power numbers** (watts, W/kg, FTP or similar) for riders.

## Commands

```bash
npm run dev       # start Vite dev server
npm run build     # tsc -b (typecheck, no emit) + vite build -> dist/
npm run preview   # serve the built dist/ locally
npm run lint       # oxlint
```

There is no test suite/runner configured in this repo.

## Architecture

- **Routing**: `src/App.tsx` defines all routes under a single `RootLayout` (`/`, `/partners`, `/contacts`, `*` -> `NotFound`). Add new pages by adding a route here and a file under `src/pages/`.
- **Scroll-reveal / count-up**: `src/hooks/useInView.ts` is a generic IntersectionObserver hook (fires once, doesn't reset). `src/components/Reveal.tsx` and `src/components/Counter.tsx` are built on top of it and shared across pages (Home, Partners) — reuse them rather than adding an animation library. Each page importing `Reveal` needs the `.reveal`/`.reveal.is-in` CSS rules in its own CSS file (duplicated per-page like the rest of the styling, not centralized).
- **News**: each post is a Markdown file in `src/content/news/` named `YYYY-MM-DD-slug.md`, with a `---` header block (`title`, `date`, `summary` required; `category`, `cover` optional — `cover` is a path under `public/`). `src/data/news.ts` loads them all at build time via `import.meta.glob`, parses the header, and renders the body with `marked`. `News.tsx` (`/news`) lists them, `NewsArticle.tsx` (`/news/:slug`) renders one, and `Home.tsx` shows the three newest (the section hides itself when there are none) — all through the shared `src/components/NewsCard.tsx`. When adding a post, also add its URL to `public/sitemap.xml` (it's a static file, not generated).
- **Layout**: `src/layouts/RootLayout.tsx` is the persistent shell — fixed header (logo box, inline nav, gold "Partner with us" button, mail icon; below 900px the nav collapses into a hamburger that opens a full-screen phone menu) and an espresso footer with link columns. Nav items come from `NAV_ITEMS`, filtered by `PAGE_READY`. It also resets scroll on route change and locks body scroll while the phone menu is open. `RootLayout.css` also holds the shared `.btn` / `.btn--gold` / `.btn--dark` button styles used by the shell and pages.
- **Site data**: `src/data/site.ts` (Google Form, Instagram, email, `PAGE_READY` flags), `riders.ts` (the squad, see below), `races.ts` (all 2027 races with dates, type, facts and notes; Home shows the next four, the Races page and the .ics file use all of them), `staff.ts`, `partners.ts` (main sponsor + partners: logos, what they do, kit placement and highlight boxes, optional website `url`). Pages read from these instead of hardcoding lists. `people.ts` is the older staff list still used by the Partners pitch.
- **SEO**: `src/components/Seo.tsx` is a per-page component (no `<Seo>` render output — it just mutates `document.head` via `useEffect`) that sets title/description/canonical/robots/OG tags. Every page component renders one. Because this is CSR with no SSR, `index.html` also carries static site-wide OG/Twitter/JSON-LD tags as a fallback for crawlers that don't execute JS (`Seo.tsx`'s tags only reach crawlers that do, like Googlebot).
- **GitHub Pages SPA routing hack**: `public/404.html` + the inline script at the top of `index.html` implement the [rafgraph/spa-github-pages](https://github.com/rafgraph/spa-github-pages) redirect trick, since GitHub Pages has no server-side rewrites. `vite.config.ts` sets `base: '/'` because the custom domain (`public/CNAME`) serves from root, not a `/prolog-cycling/` subpath.
- **Deploy**: `.github/workflows/pages.yml` builds and deploys `dist/` to GitHub Pages on every push to `main`. No preview/staging environment.
- **Path alias**: `@` -> `src/` (configured in `vite.config.ts`).

## Design tokens

`src/design-tokens/` is the source of truth for the visual system, documented in `src/design-tokens/README.md`:
- `tokens.css` — CSS custom properties (imported once, at the top of `src/index.css`) for color, type, spacing, radius.
- `tokens.json` — same tokens as JSON for non-CSS tooling.
- `components.css`, `reference.html` — component reference/preview, not wired into the app; recreate patterns as actual React components instead of using this CSS as-is.

Locked visual direction (see the design-tokens README for full rationale): two typefaces — **PP Monument Extended** for the logo lockup, headlines, and italic display moments (`--font-hero`, `--font-display`; self-hosted — `public/fonts/*.woff2` + `@font-face` in `tokens.css`; only weights 300/400/900 exist, each with an italic, so tokens asking for an in-between weight resolve to the nearest one), and **Archivo** for body/UI copy (`--font-body`; a Google Font, loaded via `<link>` in `index.html` — Monument reads too heavy across large blocks of running text); straight-line accents (near-zero border radius, 2px solid borders for emphasis) instead of rounded/soft shapes; 8px base spacing scale (`--space-1` … `--space-9`).

**Brand palette**:

| Name | Hex | Used as |
|---|---|---|
| Champagne Gold | `#E2BB7A` | `--color-gold` — accent on dark/pitch-style sections (Partners page) |
| Cream | `#F6F1E7` | `--color-surface` (page background) |
| Deep Blue | `#00284D` | `--color-deep-blue` — used sparingly for a contrasting callout (Partners page) |
| Espresso | `#241A12` | `--color-espresso` — dark section backgrounds (Partners page) |

`--color-surface-alt`/`--color-border` (`#EBE7DA`/`#DBD6C8`) still derive from the old off-white surface and haven't been reconciled against Cream — revisit if they start to clash. Since the 2027 redesign, Home and the shell use full-width colour bands too: espresso (hero, races, footer), deep blue ("data-driven" band, roadmap 2032), gold (CTAs, partner band) and surface-alt (staff). Supporting shades are tokens (`--color-espresso-raised`, `--color-on-dark-muted`, `--color-border-dark`, `--color-gold-100/200/400`); add a token before using any new shade. Body copy on light surfaces stays black / `--color-ink-muted`. When touching the palette, update `tokens.css` and `tokens.json` together (and `design-tokens/README.md`'s color table) so they stay in sync.

Per-page CSS lives next to its page (`Home.css` next to `Home.tsx`); `RootLayout.css` covers the shared shell. Both rely entirely on the custom properties from `tokens.css` rather than hardcoded values.
