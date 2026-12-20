import { DAY_MS, round3 } from './consumption'

export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100
}

export function estimateCost(consumptionM3: number, unitPrice: number): number {
  if (!Number.isFinite(consumptionM3) || !Number.isFinite(unitPrice)) return 0
  return round2(Math.max(0, consumptionM3) * Math.max(0, unitPrice))
}

export function m3ToLiters(m3: number): number {
  return Math.round(m3 * 1000)
}

export interface MonthProjection {
  consumption: number
  cost: number
}

export function projectMonth(
  monthSoFar: number,
  avgDaily: number,
  lastReadingAt: number,
  unitPrice: number,
): MonthProjection {
  const d = new Date(lastReadingAt)
  const monthEnd = new Date(d.getFullYear(), d.getMonth() + 1, 1).getTime()
  const remainingDays = Math.max(0, monthEnd - lastReadingAt) / DAY_MS
  const consumption = round3(monthSoFar + avgDaily * remainingDays)
  return { consumption, cost: estimateCost(consumption, unitPrice) }
}
