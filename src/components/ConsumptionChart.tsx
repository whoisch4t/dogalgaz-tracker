import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { Period } from '../types'
import { estimateCost } from '../utils/billing'
import { parseDayKey, series } from '../utils/consumption'
import { formatM3, formatTL, shortLabel } from '../utils/format'
import { Card } from './ui'

interface Props {
  daily: ReadonlyMap<string, number>
  first?: number
  last?: number
  unitPrice: number
}

const PERIODS: { id: Period; label: string; points: number }[] = [
  { id: 'day', label: 'Günlük', points: 30 },
  { id: 'week', label: 'Haftalık', points: 16 },
  { id: 'month', label: 'Aylık', points: 12 },
]

const MONTH_LONG = new Intl.DateTimeFormat('tr-TR', { month: 'long', year: 'numeric' })
const DAY_LONG = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', weekday: 'short' })

function tooltipTitle(key: string, period: Period): string {
  if (period === 'month') return MONTH_LONG.format(parseDayKey(key))
  if (period === 'week') return `${DAY_LONG.format(parseDayKey(key))} haftası`
  return DAY_LONG.format(parseDayKey(key))
}

export function ConsumptionChart({ daily, first, last, unitPrice }: Props) {
  const [period, setPeriod] = useState<Period>('day')
  const cfg = PERIODS.find((p) => p.id === period)!
  const data = first !== undefined && last !== undefined ? series(daily, period, first, last, cfg.points) : []
  const hasData = data.some((d) => d.consumption > 0)

  return (
    <Card
      title="Tüketim"
      action={
        <div role="tablist" className="inline-flex rounded-lg bg-stone-100 p-0.5 text-xs font-medium">
          {PERIODS.map((p) => (
            <button
              key={p.id}
              role="tab"
              aria-selected={period === p.id}
              onClick={() => setPeriod(p.id)}
              className={`rounded-md px-2.5 py-1 transition-colors ${
                period === p.id ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      }
    >
      {hasData ? (
        <div className="h-64 sm:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -12 }}>
              <CartesianGrid vertical={false} stroke="#e7e5e4" />
              <XAxis
                dataKey="key"
                tickFormatter={shortLabel}
                tick={{ fontSize: 11, fill: '#78716c' }}
                tickLine={false}
                axisLine={{ stroke: '#d6d3d1' }}
                minTickGap={16}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#78716c' }}
                tickLine={false}
                axisLine={false}
                width={48}
                tickFormatter={(v: number) => v.toLocaleString('tr-TR', { maximumFractionDigits: 1 })}
              />
              <Tooltip
                cursor={{ fill: '#f5f5f4' }}
                content={({ active, payload }) => {
                  const p = payload?.[0]?.payload as { key: string; consumption: number } | undefined
                  if (!active || !p) return null
                  return (
                    <div className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs shadow-md">
                      <div className="font-medium text-stone-900">{tooltipTitle(p.key, period)}</div>
                      <div className="mt-1 tabular-nums text-stone-700">{formatM3(p.consumption)}</div>
                      <div className="tabular-nums text-stone-500">~{formatTL(estimateCost(p.consumption, unitPrice))}</div>
                    </div>
                  )
                }}
              />
              <Bar dataKey="consumption" fill="#57534e" radius={[2, 2, 0, 0]} maxBarSize={36} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="flex h-64 items-center justify-center rounded-lg border border-dashed border-stone-200 text-center text-sm text-stone-500">
          Grafik için farklı zamanlarda en az iki okuma girin.
        </div>
      )}
    </Card>
  )
}
