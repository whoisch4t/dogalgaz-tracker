import { useState } from 'react'
import { estimateCost, m3ToLiters } from '../utils/billing'
import { consumptionBetween } from '../utils/consumption'
import { formatInt, formatM3, formatTL, parseDecimal } from '../utils/format'
import { inputClass, labelClass } from './styles'
import { Card } from './ui'

export function Calculator({ unitPrice }: { unitPrice: number }) {
  const [prev, setPrev] = useState('1234,567')
  const [curr, setCurr] = useState('1234,619')
  const [price, setPrice] = useState(() => String(unitPrice).replace('.', ','))

  const p = parseDecimal(prev)
  const c = parseDecimal(curr)
  const u = parseDecimal(price)
  const ok = Number.isFinite(p) && Number.isFinite(c)
  const diff = ok ? consumptionBetween(p, c) : NaN

  return (
    <Card title="Hızlı hesaplama">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass} htmlFor="calc-prev">Önceki sayaç (m³)</label>
          <input id="calc-prev" inputMode="decimal" className={inputClass} value={prev} onChange={(e) => setPrev(e.target.value)} />
        </div>
        <div>
          <label className={labelClass} htmlFor="calc-curr">Güncel sayaç (m³)</label>
          <input id="calc-curr" inputMode="decimal" className={inputClass} value={curr} onChange={(e) => setCurr(e.target.value)} />
        </div>
        <div className="col-span-2">
          <label className={labelClass} htmlFor="calc-price">Birim fiyat (TL/m³)</label>
          <input id="calc-price" inputMode="decimal" className={inputClass} value={price} onChange={(e) => setPrice(e.target.value)} />
        </div>
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-3 rounded-lg border border-stone-200 p-3 text-sm">
        <div>
          <dt className="text-xs text-stone-500">Tüketim</dt>
          <dd className="font-semibold tabular-nums text-stone-900">
            {ok ? formatM3(diff) : '—'}
          </dd>
          <dd className="text-xs tabular-nums text-stone-500">{ok ? `${formatInt(m3ToLiters(diff))} litre` : ''}</dd>
        </div>
        <div>
          <dt className="text-xs text-stone-500">Tahmini maliyet</dt>
          <dd className="font-semibold tabular-nums text-stone-900">
            {ok && Number.isFinite(u) ? formatTL(estimateCost(diff, u)) : '—'}
          </dd>
        </div>
      </dl>
      {ok && diff < 0 && <p className="mt-2 text-xs text-amber-700">Güncel değer öncekinden küçük.</p>}
    </Card>
  )
}
