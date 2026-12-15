/** The 2027 race calendar, in date order: the one list to update. */
export interface Race {
  /** Day or span as shown, e.g. "25" or "16–17". */
  day: string
  month: string
  name: string
  place: string
}

export const RACES: Race[] = [
  { day: '25', month: 'April', name: 'Bundesliga Ittersdorf', place: 'Ittersdorf, Germany' },
  { day: '30', month: 'May', name: 'Bundesliga Karbach', place: 'Karbach, Germany' },
  { day: '16–17', month: 'July', name: 'Road Classics Vysočina', place: 'Nové Město na Moravě, Czechia' },
  { day: '24', month: 'July', name: 'Rad am Ring', place: 'Nürburgring, Germany' },
]

/** How many races the 2027 season has in total (the full list lands with the Races page). */
export const RACE_COUNT = 9
