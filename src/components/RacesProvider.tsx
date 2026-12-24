import { useEffect, useState, type ReactNode } from 'react'
import { fetchLiveRaces } from '../data/live-races'
import { BUILT_IN_RACES, type Race } from '../data/races'
import { RacesContext, type RacesState } from '../hooks/useRaces'

// The last live calendar this browser saw, so a returning visitor starts
// from it instead of the built-in list while the fresh one loads.
const CACHE_KEY = 'prolog.races.v1'

function cachedRaces(): Race[] | null {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(CACHE_KEY) ?? 'null')
    return Array.isArray(value) && value.length > 0 ? (value as Race[]) : null
  } catch {
    return null
  }
}

/** The calendar this page was pre-rendered with (written by scripts/prerender.mjs). */
function builtRaces(): Race[] | null {
  if (import.meta.env.SSR) return null
  const json = document.getElementById('build-races')?.textContent
  return json ? (JSON.parse(json) as Race[]) : null
}

/** Loads the live race calendar once per visit (see src/data/live-races.ts). */
export default function RacesProvider({ children, initial }: { children: ReactNode; initial?: Race[] }) {
  const [state, setState] = useState<RacesState>(() => ({
    races: initial ?? cachedRaces() ?? builtRaces() ?? BUILT_IN_RACES,
    version: 0,
  }))

  useEffect(() => {
    let cancelled = false
    void fetchLiveRaces().then((live) => {
      if (cancelled || !live) return
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(live))
      } catch {
        // Storage full or blocked: the calendar still shows.
      }
      setState((prev) =>
        JSON.stringify(prev.races) === JSON.stringify(live) ? prev : { races: live, version: prev.version + 1 },
      )
    })
    return () => {
      cancelled = true
    }
  }, [])

  return <RacesContext.Provider value={state}>{children}</RacesContext.Provider>
}
