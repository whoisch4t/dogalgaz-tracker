export interface MeterReading {
  id?: number
  readAt: number
  value: number
  note?: string
}

export type NewMeterReading = Omit<MeterReading, 'id'>

export interface Interval {
  from: MeterReading
  to: MeterReading
  consumption: number
  valid: boolean
}

export type Period = 'day' | 'week' | 'month'

export interface PeriodPoint {
  key: string
  consumption: number
}

export interface Settings {
  unitPrice: number
}
