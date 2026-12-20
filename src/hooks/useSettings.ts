import { useLiveQuery } from 'dexie-react-hooks'
import { DEFAULT_SETTINGS, getSettings } from '../db'
import type { Settings } from '../types'

export function useSettings(): Settings {
  return useLiveQuery(() => getSettings(), [], DEFAULT_SETTINGS)
}
