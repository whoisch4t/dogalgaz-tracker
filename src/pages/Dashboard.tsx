import { Calculator } from '../components/Calculator'
import { ConsumptionChart } from '../components/ConsumptionChart'
import { CsvPanel } from '../components/CsvPanel'
import { ReadingForm } from '../components/ReadingForm'
import { ReadingList } from '../components/ReadingList'
import { SettingsCard } from '../components/SettingsCard'
import { StatCards } from '../components/StatCards'
import { Card } from '../components/ui'
import { addReading } from '../db'
import { useConsumption } from '../hooks/useConsumption'
import { useReadings } from '../hooks/useReadings'
import { useSettings } from '../hooks/useSettings'
import { formatDateTime, formatM3 } from '../utils/format'

export function Dashboard() {
  const readings = useReadings()
  const { unitPrice } = useSettings()
  const list = readings ?? []
  const c = useConsumption(list)
  const lastReading = list.at(-1)

  if (readings === undefined) {
    return <div className="p-8 text-sm text-stone-500">Yükleniyor…</div>
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:py-10">
      <header>
        <h1 className="text-xl font-semibold text-stone-900">Doğalgaz Takip</h1>
        <p className="mt-0.5 text-sm text-stone-500">
          {lastReading
            ? `Son okuma: ${formatDateTime(lastReading.readAt)} · ${formatM3(lastReading.value)}`
            : 'Sayaç okumalarınızdan tüketim ve tahmini fatura'}
        </p>
      </header>

      <section className="mt-6">
        <ReadingForm
          compact
          submitLabel="Ekle"
          lastValue={lastReading?.value}
          onSubmit={async (r) => {
            await addReading(r)
          }}
        />
      </section>

      <section className="mt-6 border-y border-stone-200">
        <StatCards
          today={c.today}
          week={c.week}
          month={c.month}
          avgDaily={c.avgDaily}
          last={c.last}
          unitPrice={unitPrice}
        />
      </section>

      {c.invalidCount > 0 && (
        <p className="mt-4 text-xs text-amber-700">
          {c.invalidCount} dönemde sayaç geriye gitmiş; bu dönemler hesaba katılmadı.
        </p>
      )}

      <div className="mt-8 grid gap-10">
        <ConsumptionChart daily={c.daily} first={c.first} last={c.last} unitPrice={unitPrice} />

        <Card
          title="Okumalar"
          action={<span className="text-xs tabular-nums text-stone-500">{list.length} kayıt · toplam {formatM3(c.total)}</span>}
        >
          <ReadingList readings={list} intervals={c.intervals} />
        </Card>

        <details className="group">
          <summary className="cursor-pointer list-none text-sm font-medium text-stone-600 hover:text-stone-900 [&::-webkit-details-marker]:hidden">
            <span className="mr-1 inline-block transition-transform group-open:rotate-90">›</span>
            Ayarlar ve araçlar
          </summary>
          <div className="mt-5 grid gap-x-3 gap-y-8 sm:grid-cols-2">
            <SettingsCard key={unitPrice} unitPrice={unitPrice} />
            <CsvPanel readings={list} />
            <div className="sm:col-span-2">
              <Calculator key={`calc-${unitPrice}`} unitPrice={unitPrice} />
            </div>
          </div>
        </details>
      </div>
    </div>
  )
}
