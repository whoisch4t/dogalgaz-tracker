import { useMemo } from 'react'
import type { MeterReading } from '../types'
import {
  averageDaily,
  computeIntervals,
  consumptionInRange,
  distributeDaily,
  parseDayKey,
  totalConsumption,
  weekKey,
} from '../utils/consumption'

export function useConsumption(readings: readonly MeterReading[]) {
  return useMemo(() => {
    const intervals = computeIntervals(readings)
    const daily = distributeDaily(intervals)
    const first = readings[0]?.readAt
    const last = readings.at(-1)?.readAt

    let today = 0
    let week = 0
    let month = 0
    if (last !== undefined) {
      const d = new Date(last)
      const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
      const weekStart = parseDayKey(weekKey(last)).getTime()
      const monthStart = new Date(d.getFullYear(), d.getMonth(), 1).getTime()
      const end = last + 1
      today = consumptionInRange(intervals, dayStart, end)
      week = consumptionInRange(intervals, weekStart, end)
      month = consumptionInRange(intervals, monthStart, end)
    }

    return {
      intervals,
      daily,
      first,
      last,
      total: totalConsumption(intervals),
      today,
      week,
      month,
      avgDaily: averageDaily(intervals, 30),
      invalidCount: intervals.filter((i) => !i.valid).length,
    }
  }, [readings])
}
