import { estimateCost, projectMonth } from '../utils/billing'
import { formatM3, formatTL } from '../utils/format'

const DAY_FMT = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short' })

function dayLabel(last?: number): string {
  if (last === undefined) return 'Bugün'
  const isToday = new Date(last).toDateString() === new Date().toDateString()
  return isToday ? 'Bugün' : DAY_FMT.format(last)
}

interface Props {
  today: number
  week: number
  month: number
  avgDaily: number | null
  last?: number
  unitPrice: number
}

function Stat({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="py-3 pr-4 sm:px-5 sm:first:pl-0">
      <div className="text-xs text-stone-500">{label}</div>
      <div className="mt-0.5 text-lg font-semibold tabular-nums text-stone-900">{value}</div>
      <div className="text-xs tabular-nums text-stone-500">{sub}</div>
    </div>
  )
}

export function StatCards({ today, week, month, avgDaily, last, unitPrice }: Props) {
  const projection = avgDaily !== null && last !== undefined ? projectMonth(month, avgDaily, last, unitPrice) : null
  return (
    <div className="grid grid-cols-2 divide-stone-200 sm:grid-cols-4 sm:divide-x">
      <Stat label={dayLabel(last)} value={formatM3(today)} sub={formatTL(estimateCost(today, unitPrice))} />
      <Stat label="Bu hafta" value={formatM3(week)} sub={formatTL(estimateCost(week, unitPrice))} />
      <Stat label="Bu ay" value={formatM3(month)} sub={formatTL(estimateCost(month, unitPrice))} />
      <Stat
        label="Ay sonu tahmini"
        value={projection ? formatTL(projection.cost) : '—'}
        sub={projection ? formatM3(projection.consumption) : 'En az iki okuma gerekli'}
      />
    </div>
  )
}
