import type { Race } from './races'

/**
 * The live race calendar from the team dashboard's Supabase project: the
 * events a coach ticked "Show on website", through the public
 * `website_races()` function (public fields only: no logistics, no riders).
 *
 * The publishable key is meant to be public (it ships in every browser that
 * opens the dashboard too); it can only call what the database lets anyone
 * call.
 */

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined
const KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

/** One row of `website_races()`. */
interface CalendarRow {
  slug: string
  title: string
  start_date: string
  end_date: string
  location: string | null
  country: string | null
  race_category: string | null
  type: string | null
  facts: string | null
  note: string | null
}

const MONTH = new Intl.DateTimeFormat('en-GB', { month: 'long', timeZone: 'UTC' })
const monthOf = (iso: string) => MONTH.format(new Date(`${iso}T00:00:00Z`))
const dayOf = (iso: string) => String(Number(iso.slice(8, 10)))

/** A dashboard row as the site's Race: "16–17" and "July", or "30–2" and "June–July". */
export function fromCalendarRow(row: CalendarRow): Race {
  const multiDay = row.end_date !== row.start_date
  const startMonth = monthOf(row.start_date)
  const endMonth = monthOf(row.end_date)
  return {
    slug: row.slug,
    start: row.start_date,
    ...(multiDay ? { end: row.end_date } : {}),
    day: multiDay ? `${dayOf(row.start_date)}–${dayOf(row.end_date)}` : dayOf(row.start_date),
    month: startMonth === endMonth ? startMonth : `${startMonth}–${endMonth}`,
    name: row.title,
    place: [row.location, row.country].filter(Boolean).join(', '),
    type: row.type ?? row.race_category ?? 'Race',
    facts: row.facts ?? '',
    note: row.note ?? '',
  }
}

function isRow(value: unknown): value is CalendarRow {
  const r = value as Partial<CalendarRow> | null
  return (
    typeof r === 'object' &&
    r !== null &&
    typeof r.slug === 'string' &&
    typeof r.title === 'string' &&
    typeof r.start_date === 'string' &&
    typeof r.end_date === 'string'
  )
}

/**
 * The live calendar, in date order. Null when the site has no Supabase
 * settings, the request fails or takes over 8 seconds, or nothing is ticked
 * yet: the caller keeps its fallback.
 */
export async function fetchLiveRaces(): Promise<Race[] | null> {
  if (!SUPABASE_URL || !KEY) return null
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/website_races`, {
      method: 'POST',
      headers: { apikey: KEY, 'Content-Type': 'application/json' },
      body: '{}',
      signal: AbortSignal.timeout(8000),
    })
    if (!response.ok) return null
    const body: unknown = await response.json()
    if (!Array.isArray(body) || !body.every(isRow) || body.length === 0) return null
    return body.map(fromCalendarRow)
  } catch {
    return null
  }
}
