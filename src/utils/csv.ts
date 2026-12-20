import type { MeterReading, NewMeterReading } from '../types'
import { fromDateTimeLocal, parseDecimal } from './format'
import { sortReadings } from './consumption'

export const CSV_HEADER = ['tarih', 'sayac_m3', 'not'] as const

const pad = (n: number) => String(n).padStart(2, '0')

function formatCsvDate(ts: number): string {
  const d = new Date(ts)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function escapeField(v: string): string {
  return /[",;\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v
}

export function toCsv(readings: readonly MeterReading[]): string {
  const rows = sortReadings(readings).map((r) =>
    [formatCsvDate(r.readAt), String(r.value), r.note ?? ''].map(escapeField).join(','),
  )
  return [CSV_HEADER.join(','), ...rows].join('\r\n') + '\r\n'
}

export function parseCsvRows(text: string, delimiter: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"'
          i++
        } else quoted = false
      } else field += c
    } else if (c === '"') quoted = true
    else if (c === delimiter) {
      row.push(field)
      field = ''
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++
      row.push(field)
      rows.push(row)
      row = []
      field = ''
    } else field += c
  }
  if (field !== '' || row.length > 0) {
    row.push(field)
    rows.push(row)
  }
  return rows.filter((r) => r.some((f) => f.trim() !== ''))
}

export function parseCsvDate(input: string): number {
  const s = input.trim()
  const tr = /^(\d{1,2})[./](\d{1,2})[./](\d{4})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/.exec(s)
  if (tr) {
    const [, d, m, y, h = '0', mi = '0', sec = '0'] = tr
    return fromDateTimeLocal(`${y}-${pad(+m)}-${pad(+d)}T${pad(+h)}:${pad(+mi)}:${pad(+sec)}`)
  }
  const local = fromDateTimeLocal(s.length === 10 ? `${s}T00:00` : s)
  if (!Number.isNaN(local)) return local
  if (/^\d{4}-\d{2}-\d{2}T.*(Z|[+-]\d{2}:?\d{2})$/.test(s)) {
    const t = Date.parse(s)
    if (!Number.isNaN(t)) return t
  }
  return NaN
}

export interface CsvImportResult {
  readings: NewMeterReading[]
  errors: { line: number; message: string }[]
}

export function parseCsv(text: string): CsvImportResult {
  const clean = text.replace(/^\uFEFF/, '')
  const firstLine = clean.split(/\r?\n/, 1)[0] ?? ''
  const delimiter = firstLine.split(';').length > firstLine.split(',').length ? ';' : ','
  const rows = parseCsvRows(clean, delimiter)
  const result: CsvImportResult = { readings: [], errors: [] }

  rows.forEach((row, idx) => {
    const line = idx + 1
    const [rawDate = '', rawValue = '', ...rest] = row
    if (idx === 0 && Number.isNaN(parseCsvDate(rawDate)) && Number.isNaN(parseDecimal(rawValue))) {
      return
    }
    const readAt = parseCsvDate(rawDate)
    const value = delimiter === ',' ? Number(rawValue.trim()) : parseDecimal(rawValue)
    if (Number.isNaN(readAt)) {
      result.errors.push({ line, message: `Geçersiz tarih: "${rawDate}"` })
      return
    }
    if (rawValue.trim() === '' || !Number.isFinite(value) || value < 0) {
      result.errors.push({ line, message: `Geçersiz sayaç değeri: "${rawValue}"` })
      return
    }
    const note = rest.join(delimiter).trim()
    result.readings.push(note ? { readAt, value, note } : { readAt, value })
  })
  return result
}
