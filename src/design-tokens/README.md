# PROLOG Cycling Crew — Design System (v1)

Small token/component reference for the "coming soon" direction. Built for a women's UCI cycling team site: light, airy, blue + white, straight-line accents, minimal ornamentation.

## Fidelity
These are **high-fidelity design references** (colors, type, spacing are final choices, not placeholders). Recreate them in your app's existing stack (React/Vue/etc.) using its component patterns — don't ship this CSS/HTML as-is in production.

## Direction locked
- **Two typefaces**: **Archivo Expanded** for headlines and italic display moments (`--font-hero`, `--font-display`) — wide, all-caps-style headline type; upright headings are weight 600, the big italic titles 900. **Archivo** for body/UI copy (`--font-body`). Both are open source (SIL Open Font License, `public/fonts/Archivo-OFL.txt`) and self-hosted (`public/fonts/`, `@font-face` in `tokens.css`), so no visitor data goes to Google. They replaced PP Monument Extended, a commercial font the team has no licence for: don't bring it back without one. The logo is an image and still uses it.
- **Palette: monochrome** — black, white, and a mid-gray for muted/hover states. No color accent; contrast and bold 2px black rules/borders carry the hierarchy instead (inspired by a fixed-header reference with a bordered logo box and animated hamburger icon).
- **Primary hero style**: bold layered type — Archivo Expanded headline on a solid black field, one line rendered as an outline so imagery shows through, white header/footer bars with a 2px black rule.
- **Header**: fixed to the top of the viewport, bordered logo box (2px solid black), animated hamburger → X toggle for the mobile nav.

## Files
- `tokens.css` — CSS custom properties (colors, type, spacing, radius)
- `tokens.json` — same tokens as JSON, for non-CSS tooling
- `components.css` — small set of core component styles (nav, button, input, section rule)
- `reference.html` — live page showing every token and component together

## Colors
| Token | Hex | Use |
|---|---|---|
| `--color-white` | #FFFFFF | base surface |
| `--color-black` | #000000 | raw black, bold rules/borders |
| `--color-surface` | #F6F1E7 | page background (Cream) |
| `--color-surface-alt` | #EBE7DA | secondary panels |
| `--color-border` | #DBD6C8 | hairline rules, dividers |
| `--color-border-strong` | #000000 | bordered boxes (logo, inputs), focus rules |
| `--color-ink` | #000000 | headlines, primary text |
| `--color-ink-muted` | #433A32 | body copy, secondary labels (espresso at 85% on cream) |
| `--color-primary` | #000000 | links, CTAs |
| `--color-primary-deep` | #4D4D4D | link/nav hover |
| `--color-bold-bg` | #000000 | bold hero background (alternate style) |
| `--color-gold` | #E2BB7A | Champagne Gold: CTAs, accents on dark bands |
| `--color-deep-blue` | #00284D | Deep Blue: contrasting band (Home "data-driven", roadmap 2032) |
| `--color-espresso` | #241A12 | Espresso: dark bands, footer, hero |
| `--color-espresso-raised` | #33261B | cards sitting on espresso |
| `--color-on-dark-muted` | #D9D2C7 | secondary text on espresso / deep blue |
| `--color-border-dark` | #5B4E42 | hairlines on espresso |
| `--color-rider-alt` | #C9BFAD | alternate rider tile tint |
| `--color-sweater` | #E4DBCA | the team sweater in the portraits; tiles where a photo is missing |
| `--color-gold-100` / `-200` / `-400` | #F1E2C3 / #EDD6A8 / #D3A45C | roadmap gold ramp around `--color-gold` |

Palette stays to these values — don't introduce new accents; add a token here (and in `tokens.css` / `tokens.json`) before using a new shade.

## Typography
- Hero, headings, italic display moments: **Archivo Expanded** (`--font-hero`, `--font-display`).
- Body copy and UI text: **Archivo** (`--font-body`) — regular/500/600 weights plus italic are loaded; anything heavier falls back to the nearest loaded weight.
- Previously explored but no longer used: Inter (body/UI), Instrument Serif (italic display), Anton (headline). Alt pairings explored at the time: Cormorant Garamond (softer/classic), Bricolage Grotesque (modern sans, no serif).

Scale in `tokens.css` under `--text-*`.

## Spacing & shape
8px base spacing scale (`--space-1` = 4px … `--space-9` = 96px). Straight lines over rounding: default radius is 0–2px (`--radius-sm`), except buttons, which are slightly rounded (`--radius-md`, 8px); avoid large border-radius and soft blob shapes. Bold 2px black borders (`--color-border-strong`) box off key elements (logo, hero) instead of shadows or color.

## Source designs
See `Cycling Team Landing Concepts.dc.html` in the parent project for the full explored options (2A/2B/2C font pairings, 3A bold hero).
