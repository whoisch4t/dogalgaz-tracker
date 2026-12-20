import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'
import type { MeterReading } from '../types'

export function useReadings(): MeterReading[] | undefined {
  return useLiveQuery(() => db.readings.orderBy('readAt').toArray(), [])
}
