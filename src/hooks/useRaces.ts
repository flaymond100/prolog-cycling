import { createContext, useContext } from 'react'
import { BUILT_IN_RACES, type Race } from '../data/races'

export interface RacesState {
  /** In date order: the live calendar once loaded, else the last one seen or the built-in list. */
  races: Race[]
  /** Changes whenever `races` is replaced, for keying views that hold an index into it. */
  version: number
}

export const RacesContext = createContext<RacesState>({ races: BUILT_IN_RACES, version: 0 })

/** The race calendar every page shows (see RacesProvider). */
export const useRaces = () => useContext(RacesContext)
