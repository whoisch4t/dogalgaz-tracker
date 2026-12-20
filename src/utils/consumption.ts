import type { Interval, MeterReading, Period, PeriodPoint } from '../types'

export const DAY_MS = 24 * 60 * 60 * 1000

export function round3(n: number): number {
  return Math.round(n * 1000) / 1000
}

export function consumptionBetween(previous: number, current: number): number {
  return round3(current - previous)
}

export function sortReadings(readings: readonly MeterReading[]): MeterReading[] {
  return [...readings].sort((a, b) => a.readAt - b.readAt || (a.id ?? 0) - (b.id ?? 0))
}

export function computeIntervals(readings: readonly MeterReading[]): Interval[] {
  const sorted = sortReadings(readings)
  const intervals: Interval[] = []
  for (let i = 1; i < sorted.length; i++) {
    const from = sorted[i - 1]
    const to = sorted[i]
    const diff = consumptionBetween(from.value, to.value)
    const valid = diff >= 0
    intervals.push({ from, to, consumption: valid ? diff : 0, valid })
  }
  return intervals
}

export function totalConsumption(intervals: readonly Interval[]): number {
  return round3(intervals.reduce((sum, i) => sum + (i.valid ? i.consumption : 0), 0))
}

const pad = (n: number) => String(n).padStart(2, '0')

export function dayKey(ts: number | Date): string {
  const d = new Date(ts)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function monthKey(ts: number | Date): string {
  const d = new Date(ts)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
}

export function weekKey(ts: number | Date): string {
  const d = new Date(ts)
  const offset = (d.getDay() + 6) % 7
  return dayKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() - offset))
}

export function parseDayKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d ?? 1)
}

function nextMidnight(ts: number): number {
  const d = new Date(ts)
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime()
}

export function distributeDaily(intervals: readonly Interval[]): Map<string, number> {
  const daily = new Map<string, number>()
  const add = (key: string, v: number) => daily.set(key, (daily.get(key) ?? 0) + v)

  for (const it of intervals) {
    if (!it.valid) continue
    const start = it.from.readAt
    const end = it.to.readAt
    const span = end - start
    if (span <= 0) {
      if (it.consumption > 0) add(dayKey(end), it.consumption)
      continue
    }
    let cursor = start
    while (cursor < end) {
      const segEnd = Math.min(nextMidnight(cursor), end)
      add(dayKey(cursor), (it.consumption * (segEnd - cursor)) / span)
      cursor = segEnd
    }
  }

  for (const [k, v] of daily) daily.set(k, round3(v))
  return daily
}

const keyFor: Record<Period, (ts: number | Date) => string> = {
  day: dayKey,
  week: weekKey,
  month: monthKey,
}

export function aggregate(daily: ReadonlyMap<string, number>, period: Period): PeriodPoint[] {
  const out = new Map<string, number>()
  for (const [day, v] of daily) {
    const k = period === 'day' ? day : keyFor[period](parseDayKey(day))
    out.set(k, (out.get(k) ?? 0) + v)
  }
  return [...out.entries()]
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([key, consumption]) => ({ key, consumption: round3(consumption) }))
}

export function series(
  daily: ReadonlyMap<string, number>,
  period: Period,
  firstTs: number,
  lastTs: number,
  maxPoints: number,
): PeriodPoint[] {
  if (lastTs < firstTs) return []
  const values = new Map(aggregate(daily, period).map((p) => [p.key, p.consumption]))
  const keys: string[] = []
  const key = keyFor[period]
  const end = key(lastTs)
  let d = parseDayKey(key(firstTs))
  for (;;) {
    const k = key(d)
    keys.push(k)
    if (k >= end) break
    if (period === 'day') d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)
    else if (period === 'week') d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7)
    else d = new Date(d.getFullYear(), d.getMonth() + 1, 1)
  }
  return keys.slice(-maxPoints).map((k) => ({ key: k, consumption: values.get(k) ?? 0 }))
}

export function consumptionInRange(intervals: readonly Interval[], from: number, to: number): number {
  let sum = 0
  for (const it of intervals) {
    if (!it.valid || it.consumption === 0) continue
    const s = it.from.readAt
    const e = it.to.readAt
    if (e - s <= 0) {
      if (e >= from && e < to) sum += it.consumption
      continue
    }
    const overlap = Math.min(e, to) - Math.max(s, from)
    if (overlap > 0) sum += (it.consumption * overlap) / (e - s)
  }
  return round3(sum)
}

export function averageDaily(intervals: readonly Interval[], windowDays = 30): number | null {
  const valid = intervals.filter((i) => i.valid && i.to.readAt > i.from.readAt)
  if (valid.length === 0) return null
  const end = Math.max(...valid.map((i) => i.to.readAt))
  const start = end - windowDays * DAY_MS
  let covered = 0
  let sum = 0
  for (const it of valid) {
    const s = Math.max(it.from.readAt, start)
    const e = Math.min(it.to.readAt, end)
    if (e <= s) continue
    covered += e - s
    sum += (it.consumption * (e - s)) / (it.to.readAt - it.from.readAt)
  }
  if (covered === 0) return null
  return round3((sum / covered) * DAY_MS)
}
