/**
 * The team's partners: logos for the band on every page, and the details the
 * /partners page shows (what they do, where they sit on the kit).
 * Logos are under public/partners/; heights are tuned per logo so they read
 * at a similar weight. Unknown details stay "[Placeholder]".
 */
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
}

/** Light logo, made for dark backgrounds. */
export const MAIN_SPONSOR: Partner = {
  key: 'audare',
  name: 'Audare',
  logo: 'partners/audare.png',
  height: 34,
  about: 'Main sponsor',
  placement: 'Chest, back',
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
  },
  {
    key: 'ventro',
    name: 'Ventro Cycling',
    logo: 'partners/ventro.png',
    height: 40,
    about: 'Cycling coaching and performance',
    placement: 'Back pocket',
  },
  {
    key: 'dreizehn37',
    name: 'Dreizehn37 Immobiliengruppe',
    logo: 'partners/dreizehn37.png',
    height: 44,
    about: 'Real estate',
    placement: 'Back pocket',
  },
  {
    key: 'kolossa',
    name: 'Kolossa Meyer & Kollegen',
    logo: 'partners/kolossa-meyer.png',
    height: 30,
    about: 'Business law firm',
    placement: 'Back pocket',
  },
  {
    key: '4endurance',
    name: '4Endurance',
    logo: 'partners/4endurance.png',
    height: 18,
    about: 'Sports nutrition',
    placement: 'Chest',
  },
  {
    key: 'limar',
    name: 'Limar',
    logo: 'partners/limar.png',
    height: 18,
    about: 'Team helmet',
    placement: 'Shoulders, helmet',
  },
  {
    key: 'athletexhub',
    name: 'athleteXhub',
    logo: 'partners/athletexhub.png',
    height: 18,
    about: 'Connects athletes and brands for sponsorship',
    placement: 'Chest',
  },
]
