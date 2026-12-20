import { useRef, useState, type ChangeEvent } from 'react'
import { importReadings } from '../db'
import type { MeterReading } from '../types'
import { parseCsv, toCsv } from '../utils/csv'
import { dayKey } from '../utils/consumption'
import { buttonClass, labelClass } from './styles'
import { Card } from './ui'

type Status = { kind: 'ok' | 'error'; text: string; details?: string[] }

export function CsvPanel({ readings }: { readings: readonly MeterReading[] }) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [status, setStatus] = useState<Status | null>(null)

  function exportCsv() {
    const blob = new Blob(['\uFEFF', toCsv(readings)], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `dogalgaz-okumalari-${dayKey(Date.now())}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const { readings: parsed, errors } = parseCsv(await file.text())
      if (parsed.length === 0) {
        setStatus({
          kind: 'error',
          text: 'Dosyada okunabilir kayıt bulunamadı.',
          details: errors.slice(0, 5).map((er) => `Satır ${er.line}: ${er.message}`),
        })
        return
      }
      const { added, skipped } = await importReadings(parsed)
      setStatus({
        kind: 'ok',
        text: `${added} kayıt eklendi${skipped ? `, ${skipped} mevcut kayıt atlandı` : ''}.`,
        details: errors.slice(0, 5).map((er) => `Satır ${er.line} atlandı: ${er.message}`),
      })
    } catch (err) {
      setStatus({ kind: 'error', text: err instanceof Error ? err.message : 'Dosya okunamadı.' })
    }
  }

  return (
    <Card title="CSV">
      <span className={labelClass}>Okuma verileri</span>
      <div className="flex gap-2">
        <button className={`${buttonClass.secondary} flex-1`} onClick={exportCsv} disabled={readings.length === 0}>
          Dışa aktar
        </button>
        <button className={`${buttonClass.secondary} flex-1`} onClick={() => fileRef.current?.click()}>
          İçe aktar
        </button>
        <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" onChange={onFile} />
      </div>
      {status && (
        <div
          role="status"
          className={`mt-3 rounded-lg px-3 py-2 text-xs ${status.kind === 'ok' ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'}`}
        >
          <p>{status.text}</p>
          {status.details?.map((d) => <p key={d} className="opacity-80">{d}</p>)}
        </div>
      )}
    </Card>
  )
}
