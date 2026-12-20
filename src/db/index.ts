import Dexie, { type EntityTable } from 'dexie'
import type { MeterReading, NewMeterReading, Settings } from '../types'

interface SettingRow {
  key: string
  value: unknown
}

export const DEFAULT_SETTINGS: Settings = { unitPrice: 10 }

export class GasDB extends Dexie {
  readings!: EntityTable<MeterReading, 'id'>
  settings!: EntityTable<SettingRow, 'key'>

  constructor(name = 'dogalgaz-tracker') {
    super(name)
    this.version(1).stores({
      readings: '++id, readAt',
      settings: 'key',
    })
  }
}

export const db = new GasDB()

export function validateReading(r: NewMeterReading): string | null {
  if (!Number.isFinite(r.readAt)) return 'Geçerli bir tarih ve saat girin.'
  if (!Number.isFinite(r.value)) return 'Sayaç değeri bir sayı olmalı.'
  if (r.value < 0) return 'Sayaç değeri negatif olamaz.'
  return null
}

function normalize(r: NewMeterReading): NewMeterReading {
  const note = r.note?.trim()
  return { readAt: r.readAt, value: r.value, ...(note ? { note } : {}) }
}

export async function addReading(r: NewMeterReading, database: GasDB = db): Promise<number> {
  const err = validateReading(r)
  if (err) throw new Error(err)
  return (await database.readings.add(normalize(r))) as number
}

export async function updateReading(id: number, r: NewMeterReading, database: GasDB = db): Promise<void> {
  const err = validateReading(r)
  if (err) throw new Error(err)
  await database.readings.put({ id, ...normalize(r) })
}

export async function deleteReading(id: number, database: GasDB = db): Promise<void> {
  await database.readings.delete(id)
}

export async function importReadings(
  list: readonly NewMeterReading[],
  database: GasDB = db,
): Promise<{ added: number; skipped: number }> {
  return database.transaction('rw', database.readings, async () => {
    const existing = new Set((await database.readings.toArray()).map((r) => r.readAt))
    const fresh: NewMeterReading[] = []
    for (const r of list) {
      if (validateReading(r) || existing.has(r.readAt)) continue
      existing.add(r.readAt)
      fresh.push(normalize(r))
    }
    await database.readings.bulkAdd(fresh)
    return { added: fresh.length, skipped: list.length - fresh.length }
  })
}

export async function getSettings(database: GasDB = db): Promise<Settings> {
  const rows = await database.settings.toArray()
  const stored = Object.fromEntries(rows.map((r) => [r.key, r.value])) as Partial<Settings>
  return { ...DEFAULT_SETTINGS, ...stored }
}

export async function setSetting<K extends keyof Settings>(
  key: K,
  value: Settings[K],
  database: GasDB = db,
): Promise<void> {
  await database.settings.put({ key, value })
}
