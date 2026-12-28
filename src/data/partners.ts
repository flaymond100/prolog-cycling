/**
 * The team's partners: logos for the band on every page, and the details the
 * /partners page shows (what they do, where they sit on the kit).
 * Logos are under public/partners/; heights are tuned per logo so they read
 * at a similar weight.
 */
/** A logo's place on one kit drawing (public/kit/), in % of that drawing. */
export interface KitSpot {
  on: 'helmet' | 'front' | 'back'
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
  /** Every place the logo appears on the kit drawings. Measure again when a drawing changes. */
  spots: KitSpot[]
  /** Their website: the logo bar links here. */
  url: string
}

/** Light logo, made for dark backgrounds. */
export const MAIN_SPONSOR: Partner = {
  key: 'audare',
  name: 'Audare',
  logo: 'partners/audare.png',
  height: 34,
  about: 'Main sponsor',
  placement: 'Chest, back, helmet',
  spots: [
    { on: 'front', left: 37.8, top: 58.9, width: 26.4, height: 6.8 },
    { on: 'back', left: 32, top: 40, width: 34.1, height: 6.5 },
    { on: 'helmet', left: 37.8, top: 49.5, width: 7.4, height: 4.6 },
  ],
  url: 'https://audare.de/',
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
    spots: [
      { on: 'front', left: 32.2, top: 19.7, width: 13.5, height: 4.7 },
      { on: 'back', left: 43, top: 6, width: 13.2, height: 2.6 },
      { on: 'back', left: 44.6, top: 90.2, width: 13, height: 2.8 },
    ],
    url: 'https://gobik.com/',
  },
  {
    key: 'ventro',
    name: 'Ventro Cycling',
    logo: 'partners/ventro.png',
    height: 40,
    about: 'Cycling coaching and performance',
    placement: 'Back pocket',
    spots: [
      { on: 'back', left: 24.8, top: 76.8, width: 13.9, height: 5 },
    ],
    url: 'https://ventrocycling.com/',
  },
  {
    key: 'dreizehn37',
    name: 'Dreizehn37 Immobiliengruppe',
    logo: 'partners/dreizehn37.png',
    height: 44,
    about: 'Real estate',
    placement: 'Back pocket',
    spots: [
      { on: 'back', left: 61.7, top: 75.3, width: 15.7, height: 6.5 },
    ],
    url: 'https://dreizehn37-immobilien.de/',
  },
  {
    key: 'kolossa',
    name: 'Kolossa Meyer & Kollegen',
    logo: 'partners/kolossa-meyer.png',
    height: 30,
    about: 'Business law firm',
    placement: 'Back pocket',
    spots: [
      { on: 'back', left: 42.2, top: 78, width: 16.8, height: 3.5 },
    ],
    url: 'https://kanzlei-kolossa.com/',
  },
  {
    key: '4endurance',
    name: '4Endurance',
    logo: 'partners/4endurance.png',
    height: 18,
    about: 'Sports nutrition',
    placement: 'Chest',
    spots: [
      { on: 'front', left: 55, top: 21.9, width: 17, height: 3.5 },
    ],
    url: 'https://4endurance.com/',
  },
  {
    key: 'limar',
    name: 'Limar',
    logo: 'partners/limar.png',
    height: 18,
    about: 'Team helmet',
    placement: 'Shoulders, helmet',
    spots: [
      { on: 'front', left: 7.4, top: 5.3, width: 24.3, height: 15.4 },
      { on: 'front', left: 67.6, top: 5.3, width: 25.1, height: 15.4 },
      { on: 'helmet', left: 59.7, top: 62.3, width: 22.3, height: 21 },
    ],
    url: 'https://limar.com/',
  },
  {
    key: 'athletexhub',
    name: 'athleteXhub',
    logo: 'partners/athletexhub.png',
    height: 18,
    about: 'Connects athletes and brands for sponsorship',
    placement: 'Chest',
    spots: [
      { on: 'front', left: 31.7, top: 25.3, width: 14.6, height: 3.1 },
    ],
    url: 'https://athletexhub.com/',
  },
]
