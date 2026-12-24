/**
 * The team's partners: logos for the band on every page, and the details the
 * /partners page shows (what they do, where they sit on the kit).
 * Logos are under public/partners/; heights are tuned per logo so they read
 * at a similar weight. Unknown details stay "[Placeholder]".
 */
export type KitPiece = 'helmet' | 'front' | 'back'

/** A box around the partner's logo on a kit drawing, in % of that drawing. */
export interface KitMark {
  piece: KitPiece
  left: number
  top: number
  width: number
  height: number
}

export interface Partner {
  key: string
  name: string
  logo: string
  /** Logo height in the partner band. */
  height: number
  /** One line under the name on /partners. */
  about: string
  /** Where the logo sits on the kit, in words. */
  placement: string
  /** Their website. Buttons linking to it stay hidden until it's set. */
  url?: string
  marks: KitMark[]
}

/** Light logo, made for dark backgrounds. */
export const MAIN_SPONSOR: Partner = {
  key: 'audare',
  name: 'Audare',
  logo: 'partners/audare.png',
  height: 34,
  about: 'Main sponsor',
  placement: 'Chest, back',
  marks: [
    { piece: 'front', left: 36.53, top: 56.57, width: 29.36, height: 9.25 },
    { piece: 'back', left: 30.21, top: 38.88, width: 37.45, height: 8.38 },
  ],
}

/** The same Audare logo in espresso, for light backgrounds. */
export const MAIN_SPONSOR_DARK_LOGO = 'partners/audare-dark.png'

/** The news post that announced the main sponsor. */
export const MAIN_SPONSOR_STORY = '/news/we-are-now-prolog-audare-cycling-team'

export const PARTNERS: Partner[] = [
  {
    key: 'gobik',
    name: 'Gobik',
    logo: 'partners/gobik.png',
    height: 28,
    about: 'Makes our 2027 kit',
    placement: 'Chest, back',
    marks: [
      { piece: 'front', left: 30.98, top: 18.13, width: 15.49, height: 6.33 },
      { piece: 'back', left: 41.56, top: 4.74, width: 16.17, height: 4.86 },
    ],
  },
  {
    key: 'ventro',
    name: 'Ventro Cycling',
    logo: 'partners/ventro.png',
    height: 40,
    about: 'Cycling coaching and performance',
    placement: 'Back pocket',
    marks: [{ piece: 'back', left: 23.12, top: 75.7, width: 17.02, height: 7.05 }],
  },
  {
    key: 'dreizehn37',
    name: 'Dreizehn37 Immobiliengruppe',
    logo: 'partners/dreizehn37.png',
    height: 44,
    about: 'Real estate',
    placement: 'Back pocket',
    marks: [{ piece: 'back', left: 60.57, top: 74.97, width: 18.16, height: 7.78 }],
  },
  {
    key: 'kolossa',
    name: 'Kolossa Meyer & Kollegen',
    logo: 'partners/kolossa-meyer.png',
    height: 30,
    about: 'Business law firm',
    placement: 'Back pocket',
    marks: [{ piece: 'back', left: 40.71, top: 77.16, width: 19.57, height: 5.35 }],
  },
  {
    key: '4endurance',
    name: '4Endurance',
    logo: 'partners/4endurance.png',
    height: 18,
    about: 'Sports nutrition',
    placement: 'Chest',
    marks: [{ piece: 'front', left: 53.64, top: 20.56, width: 19.19, height: 5.35 }],
  },
  {
    key: 'limar',
    name: 'Limar',
    logo: 'partners/limar.png',
    height: 18,
    about: 'Team helmet',
    placement: 'Shoulders, helmet',
    marks: [
      { piece: 'helmet', left: 58.63, top: 61.45, width: 24.91, height: 23.13 },
      { piece: 'front', left: 6.01, top: 3.65, width: 28.44, height: 18.86 },
      { piece: 'front', left: 66.59, top: 3.65, width: 26.59, height: 18.86 },
    ],
  },
  {
    key: 'athletexhub',
    name: 'athleteXhub',
    logo: 'partners/athletexhub.png',
    height: 18,
    about: 'Connects athletes and brands for sponsorship',
    placement: 'Chest',
    marks: [{ piece: 'front', left: 30.52, top: 24.7, width: 16.88, height: 4.14 }],
  },
]
