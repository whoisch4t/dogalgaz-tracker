import { useState, type FormEvent } from 'react'
import { setSetting } from '../db'
import { parseDecimal } from '../utils/format'
import { buttonClass, inputClass, labelClass } from './styles'
import { Card } from './ui'

export function SettingsCard({ unitPrice }: { unitPrice: number }) {
  const [draft, setDraft] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const value = draft ?? String(unitPrice).replace('.', ',')
  const parsed = parseDecimal(value)
  const valid = Number.isFinite(parsed) && parsed >= 0

  async function save(e: FormEvent) {
    e.preventDefault()
    if (!valid) return
    await setSetting('unitPrice', parsed)
    setDraft(null)
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }

  return (
    <Card title="Birim fiyat">
      <form onSubmit={save} className="flex items-end gap-2">
        <div className="flex-1">
          <label className={labelClass} htmlFor="unit-price">TL / m³</label>
          <input
            id="unit-price"
            inputMode="decimal"
            className={inputClass}
            value={value}
            onChange={(e) => setDraft(e.target.value)}
            aria-invalid={!valid}
          />
        </div>
        <button type="submit" className={buttonClass.secondary} disabled={!valid || draft === null}>
          {saved ? 'Kaydedildi' : 'Kaydet'}
        </button>
      </form>
    </Card>
  )
}
