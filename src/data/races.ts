/**
 * The race calendar. The live list comes from the team dashboard
 * (app.prolog-cycling.com → Calendar → an event's Website panel), read by
 * `src/data/live-races.ts` when a visitor opens the site. BUILT_IN_RACES below
 * is only the fallback for when the dashboard cannot be reached: keep it
 * roughly in step, in date order.
 */
export interface Race {
  slug: string
  /** First day, ISO. */
  start: string
  /** Last day, ISO, for races over more than one day. */
  end?: string
  /** Day or span as shown, e.g. "25" or "16–17". */
  day: string
  month: string
  name: string
  place: string
  type: string
  facts: string
  note: string
}

/**
 * Race photos under public/, by slug (the race's "web address" in the
 * dashboard). Races without one show the kick-off group photo.
 */
export const RACE_IMAGES: Record<string, string> = {}

/**
 * Race organisers' own logos under public/races/logos/, by slug, shown on a
 * small dark plate over the race photo. Use only the organiser's official
 * file (from its website or press kit).
 */
export const RACE_LOGOS: Record<string, string> = {
  'rad-am-ring': 'races/logos/rad-am-ring.svg',
  'road-classics-vysocina': 'races/logos/road-classics.svg',
  'road-classics-jested': 'races/logos/road-classics.svg',
}

export const BUILT_IN_RACES: Race[] = [
  {
    slug: 'bundesliga-ittersdorf',
    start: '2027-04-25',
    day: '25',
    month: 'April',
    name: 'Bundesliga Ittersdorf',
    place: 'Ittersdorf, Saargau, Germany',
    type: 'Frauen-Bundesliga',
    facts: '100 km, 1,700 m up',
    note: 'Our first race. In 2027 our riders enter individually, and in 2028 we join the Bundesliga as a team.',
  },
  {
    slug: 'sudety-tour',
    start: '2027-05-08',
    end: '2027-05-09',
    day: '8–9',
    month: 'May',
    name: 'Sudety Tour',
    place: 'Broumov, Czechia',
    type: 'UCI Gran Fondo',
    facts: '85 or 147 km',
    note: 'A UCI Gran Fondo World Series race across the Czech–Polish border, starting in Broumov.',
  },
  {
    slug: 'bundesliga-karbach',
    start: '2027-05-30',
    day: '30',
    month: 'May',
    name: 'Bundesliga Karbach',
    place: 'Karbach, Germany',
    type: 'Frauen-Bundesliga',
    facts: '[Distance]',
    note: 'Second Bundesliga start of the season.',
  },
  {
    slug: 'road-classics-vysocina',
    start: '2027-07-16',
    end: '2027-07-17',
    day: '16–17',
    month: 'July',
    name: 'Road Classics Vysočina',
    place: 'Nové Město na Moravě, Czechia',
    type: 'Time trial and road race',
    facts: '100 km, 1,600 m up',
    note: 'Friday night opens with a pair time trial under lights. It is called the Prolog, and no, we did not plan that.',
  },
  {
    slug: 'rad-am-ring',
    start: '2027-07-24',
    day: '24',
    month: 'July',
    name: 'Rad am Ring',
    place: 'Nürburgring, Germany',
    type: 'Road race',
    facts: '75 or 150 km',
    note: 'Laps of the Nordschleife, straight through the Green Hell.',
  },
  {
    slug: 'offenbach-crit',
    start: '2027-08-21',
    day: '21',
    month: 'August',
    name: 'Offenbach Crit',
    place: 'Offenbach, Germany',
    type: 'Criterium',
    facts: '[Distance]',
    note: 'The first of two criteriums in Hesse that weekend.',
  },
  {
    slug: 'giessen-crit',
    start: '2027-08-22',
    day: '22',
    month: 'August',
    name: 'Giessen Crit',
    place: 'Giessen, Germany',
    type: 'Criterium',
    facts: '[Distance]',
    note: 'The second criterium, one day later.',
  },
  {
    slug: 'silva-nigra-230',
    start: '2027-09-03',
    end: '2027-09-05',
    day: '3–5',
    month: 'September',
    name: 'Silva Nigra 230',
    place: 'Bad Dürrheim, Germany',
    type: 'Stage race, 3 days',
    facts: 'Incl. time trial, 2,000+ m up',
    note: 'Three days in the Black Forest, opening with an individual time trial.',
  },
  {
    slug: 'road-classics-jested',
    start: '2027-09-18',
    day: '18',
    month: 'September',
    name: 'Road Classics Ještěd',
    place: 'Liberec, Czechia',
    type: 'Road race',
    facts: '[Distance]',
    note: 'Through the Jizera Mountains with a finish up to the Ještěd tower.',
  },
  {
    slug: 'schwerin',
    start: '2027-09-19',
    day: '19',
    month: 'September',
    name: '12. straat1 Jedermann-Radrennen Schwerin',
    place: 'Schwerin, Germany',
    type: 'Road race',
    facts: '90 km',
    note: 'Last race of season one.',
  },
]

const DAY_MS = 86_400_000
const utc = (iso: string) => Date.parse(`${iso}T00:00:00Z`)

/** Today at UTC midnight, fixed when the page loads. */
const TODAY = utc(new Date().toISOString().slice(0, 10))

export type RaceStatus = { kind: 'upcoming'; days: number } | { kind: 'today' } | { kind: 'finished' }

export function raceStatus(race: Race, today = TODAY): RaceStatus {
  const start = utc(race.start)
  const end = utc(race.end ?? race.start)
  if (today < start) return { kind: 'upcoming', days: Math.round((start - today) / DAY_MS) }
  if (today <= end) return { kind: 'today' }
  return { kind: 'finished' }
}

/** Races that haven't finished yet, in date order. */
export const upcomingRaces = (races: Race[]) => races.filter((race) => raceStatus(race).kind !== 'finished')

/** Index of the next race to feature (the last one once the season is over). */
export function nextRaceIndex(races: Race[]): number {
  const i = races.findIndex((race) => raceStatus(race).kind !== 'finished')
  return i === -1 ? races.length - 1 : i
}

/** Where a race sits on the April–September timeline, 0–100. */
export const SEASON_START = '2027-04-01'
export const SEASON_END = '2027-10-01'
export function seasonPosition(iso: string): number {
  return ((utc(iso) - utc(SEASON_START)) / (utc(SEASON_END) - utc(SEASON_START))) * 100
}

/** The whole calendar as an .ics file (all-day events). */
export function racesIcs(races: Race[]): string {
  const esc = (text: string) => text.replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\n/g, '\\n')
  const date = (iso: string) => iso.replace(/-/g, '')
  const dayAfter = (iso: string) => new Date(utc(iso) + DAY_MS).toISOString().slice(0, 10)
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Prolog Cycling//Race calendar 2027//EN',
    'CALSCALE:GREGORIAN',
    'X-WR-CALNAME:Prolog Audare Cycling Team 2027',
    ...races.flatMap((race) => [
      'BEGIN:VEVENT',
      `UID:${race.slug}-2027@prolog-cycling.com`,
      'DTSTAMP:20261215T000000Z',
      `DTSTART;VALUE=DATE:${date(race.start)}`,
      `DTEND;VALUE=DATE:${date(dayAfter(race.end ?? race.start))}`,
      `SUMMARY:${esc(`${race.name} (Prolog Audare)`)}`,
      `LOCATION:${esc(race.place)}`,
      `DESCRIPTION:${esc([race.type, race.facts, race.note].filter(Boolean).join('. '))}`,
      'URL:https://prolog-cycling.com/en/races',
      'END:VEVENT',
    ]),
    'END:VCALENDAR',
  ]
  return lines.map(fold).join('\r\n') + '\r\n'
}

/** RFC 5545: lines over 75 bytes continue on the next line after a space. */
function fold(line: string): string {
  const encoder = new TextEncoder()
  const parts: string[] = []
  let current = ''
  let bytes = 0
  for (const char of line) {
    const size = encoder.encode(char).length
    if (bytes + size > (parts.length ? 74 : 75)) {
      parts.push(current)
      current = ''
      bytes = 0
    }
    current += char
    bytes += size
  }
  parts.push(current)
  return parts.join('\r\n ')
}
