/**
 * The 2027 squad. Shown in surname order (there are no jersey numbers).
 *
 * Keep this to who a rider is, never how strong she is: no power, W/kg or
 * other performance numbers on the public site. Only the birth year is
 * stored, not the full date of birth: this repo is public.
 *
 * Photos: the cut-outs in public/riders/ (01–09.webp) and the spots in the
 * kick-off group photo are not matched to names yet. Set `photo` (and
 * `hotspot`) on a rider only once the team has confirmed which picture is her.
 */
export interface Rider {
  /** URL part: /team/<slug>. Lower case, German umlauts spelled out (ö → oe). */
  slug: string
  first: string
  surname: string
  born: number
  city: string
  /** e.g. "climber", "sprinter". */
  speciality: string
  offTheBike: string
  instagram: string
  /** One line in her own words, shown big on her profile. */
  quote: string
  story: { bike: string; week: string; goals: string }
  /** Cut-out portrait under public/. */
  photo?: string
  /**
   * Where she stands in the kick-off group photo (public/home/kickoff-group.webp),
   * as percentages of the photo: `area` is the hover target, `label` the centre
   * of the name tag.
   */
  hotspot?: { area: { left: number; top: number }; label: { left: number; top: number }; front?: boolean }
}

/** Placeholders until each rider's answers are in. */
const TO_COME = {
  city: '[City]',
  speciality: '[speciality]',
  offTheBike: '[Job or studies]',
  instagram: '[@handle]',
  quote: '[One line in her own words.]',
  story: {
    bike: '[Two or three sentences, her answer, lightly edited.]',
    week: '[Her answer.]',
    goals: '[Her answer.]',
  },
}

const SQUAD: Rider[] = [
  { slug: 'hanna-alpmann', first: 'Hanna', surname: 'Alpmann', born: 2000, ...TO_COME },
  { slug: 'greta-roehrs', first: 'Greta', surname: 'Röhrs', born: 2001, ...TO_COME },
  { slug: 'hanna-baehr', first: 'Hanna', surname: 'Bähr', born: 2000, ...TO_COME },
  { slug: 'anni-koegel', first: 'Anni', surname: 'Kögel', born: 2000, ...TO_COME },
  { slug: 'jasmin-brosius', first: 'Jasmin', surname: 'Brosius', born: 1998, ...TO_COME },
  { slug: 'fiona-klinner', first: 'Fiona', surname: 'Klinner', born: 2004, ...TO_COME },
  { slug: 'marie-sophie-knopf', first: 'Marie Sophie', surname: 'Knopf', born: 1998, ...TO_COME },
  { slug: 'estelle-beuve', first: 'Estelle', surname: 'Beuve', born: 1997, ...TO_COME },
  { slug: 'nora-boehning', first: 'Nora', surname: 'Böhning', born: 1990, ...TO_COME },
  { slug: 'kim-mattitza', first: 'Kim', surname: 'Mattitza', born: 2006, ...TO_COME },
  { slug: 'hannah-luisa-liepert', first: 'Hannah Luisa', surname: 'Liepert', born: 2003, ...TO_COME },
]

export const RIDERS: Rider[] = [...SQUAD].sort(
  (a, b) => a.surname.localeCompare(b.surname, 'de') || a.first.localeCompare(b.first, 'de'),
)

export const riderName = (rider: Rider) => `${rider.first} ${rider.surname}`

export function findRider(slug: string | undefined): Rider | undefined {
  return RIDERS.find((rider) => rider.slug === slug)
}

/** Youngest and oldest age reached during the 2027 season, e.g. "21–37". */
export function seasonAgeRange(season = 2027): string {
  const ages = RIDERS.map((rider) => season - rider.born)
  return `${Math.min(...ages)}–${Math.max(...ages)}`
}
