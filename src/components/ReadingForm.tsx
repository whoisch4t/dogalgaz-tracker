import { useId, useState, type FormEvent } from 'react'
import type { NewMeterReading } from '../types'
import { formatM3, fromDateTimeLocal, parseDecimal, toDateTimeLocal } from '../utils/format'
import { buttonClass, inputClass, labelClass } from './styles'

interface Props {
  initial?: NewMeterReading
  lastValue?: number
  submitLabel: string
  onSubmit: (r: NewMeterReading) => Promise<void>
  onCancel?: () => void
  compact?: boolean
}

export function ReadingForm({ initial, lastValue, submitLabel, onSubmit, onCancel, compact }: Props) {
  const [date, setDate] = useState(() => toDateTimeLocal(initial?.readAt ?? Date.now()))
  const [value, setValue] = useState(initial ? String(initial.value).replace('.', ',') : '')
  const [note, setNote] = useState(initial?.note ?? '')
  const uid = useId()
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const parsed = parseDecimal(value)
  const goesBack = !initial && lastValue !== undefined && Number.isFinite(parsed) && parsed < lastValue

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const readAt = fromDateTimeLocal(date)
    if (Number.isNaN(readAt)) return setError('Geçerli bir tarih ve saat girin.')
    if (!Number.isFinite(parsed)) return setError('Sayaç değerini sayı olarak girin, ör. 1234,567')
    setError(null)
    setBusy(true)
    try {
      await onSubmit({ readAt, value: parsed, note })
      if (!initial) {
        setValue('')
        setNote('')
        setDate(toDateTimeLocal(Date.now()))
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kaydedilemedi.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={compact ? 'grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end' : 'grid gap-3'}>
      <div>
        <label className={labelClass} htmlFor={`date-${uid}`}>Tarih ve saat</label>
        <input
          id={`date-${uid}`}
          type="datetime-local"
          className={inputClass}
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />
      </div>
      <div>
        <label className={labelClass} htmlFor={`value-${uid}`}>Sayaç (m³)</label>
        <input
          id={`value-${uid}`}
          inputMode="decimal"
          autoComplete="off"
          placeholder={lastValue !== undefined ? `Son: ${String(lastValue).replace('.', ',')}` : 'ör. 1234,567'}
          className={inputClass}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          required
        />
      </div>
      <div>
        <label className={labelClass} htmlFor={`note-${uid}`}>Not <span className="font-normal text-stone-400">(isteğe bağlı)</span></label>
        <input
          id={`note-${uid}`}
          className={inputClass}
          value={note}
          maxLength={200}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>
      <div className="flex gap-2">
        <button type="submit" className={`${buttonClass.primary} ${compact ? '' : 'flex-1'}`} disabled={busy}>
          {submitLabel}
        </button>
        {onCancel && (
          <button type="button" className={buttonClass.secondary} onClick={onCancel}>
            Vazgeç
          </button>
        )}
      </div>
      {goesBack && (
        <p className="text-xs text-amber-700 sm:col-span-full">
          Bu değer son okumadan ({formatM3(lastValue!)}) düşük. Sayaç değiştiyse kaydedebilirsiniz; bu dönem tüketime katılmaz.
        </p>
      )}
      {error && <p role="alert" className="text-xs text-red-600 sm:col-span-full">{error}</p>}
    </form>
  )
}
