/** Logos under public/partners/. Heights are tuned per logo so they read at a similar weight. */
export interface PartnerLogo {
  name: string
  logo: string
  height: number
}

/** Light logo, made for dark backgrounds. */
export const MAIN_SPONSOR: PartnerLogo = { name: 'Audare', logo: 'partners/audare.png', height: 34 }

export const PARTNERS: PartnerLogo[] = [
  { name: 'Gobik', logo: 'partners/gobik.png', height: 28 },
  { name: 'Ventro Cycling', logo: 'partners/ventro.png', height: 40 },
  { name: 'Dreizehn37 Immobiliengruppe', logo: 'partners/dreizehn37.png', height: 44 },
  { name: 'Kolossa Meyer & Kollegen', logo: 'partners/kolossa-meyer.png', height: 30 },
  { name: '4Endurance', logo: 'partners/4endurance.png', height: 18 },
  { name: 'Limar', logo: 'partners/limar.png', height: 18 },
  { name: 'athleteXhub', logo: 'partners/athletexhub.png', height: 18 },
]
