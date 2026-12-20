const m3Fmt = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 3, maximumFractionDigits: 3 })
const tlFmt = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' })
const intFmt = new Intl.NumberFormat('tr-TR')
const dateTimeFmt = new Intl.DateTimeFormat('tr-TR', { dateStyle: 'medium', timeStyle: 'short' })

export const formatM3 = (n: number) => `${m3Fmt.format(n)} m³`
export const formatTL = (n: number) => tlFmt.format(n)
export const formatInt = (n: number) => intFmt.format(n)
export const formatDateTime = (ts: number) => dateTimeFmt.format(ts)

export function parseDecimal(input: string): number {
  let s = input.trim().replace(/\s/g, '')
  if (s === '') return NaN
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.')
  return /^-?\d*\.?\d+$/.test(s) ? Number(s) : NaN
}

const pad = (n: number) => String(n).padStart(2, '0')

export function toDateTimeLocal(ts: number): string {
  const d = new Date(ts)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function fromDateTimeLocal(value: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value.trim())
  if (!m) return NaN
  const [, y, mo, d, h, mi, s] = m.map(Number)
  const date = new Date(y, mo - 1, d, h, mi, s || 0)
  return date.getMonth() === mo - 1 && date.getDate() === d ? date.getTime() : NaN
}

const MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara']

export function shortLabel(key: string): string {
  const [y, m, d] = key.split('-')
  const month = MONTHS[Number(m) - 1]
  return d ? `${Number(d)} ${month}` : `${month} ${y.slice(2)}`
}
