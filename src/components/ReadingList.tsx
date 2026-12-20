import { useState } from 'react'
import { deleteReading, updateReading } from '../db'
import type { Interval, MeterReading } from '../types'
import { formatDateTime, formatM3 } from '../utils/format'
import { ReadingForm } from './ReadingForm'
import { buttonClass } from './styles'

interface Props {
  readings: readonly MeterReading[]
  intervals: readonly Interval[]
}

const PAGE_SIZE = 6

const th = 'px-3 py-2 text-left text-xs font-medium text-stone-500 first:pl-0 last:pr-0'
const td = 'px-3 py-2.5 first:pl-0 last:pr-0'

export function ReadingList({ readings, intervals }: Props) {
  const [editing, setEditing] = useState<number | null>(null)
  const [confirming, setConfirming] = useState<number | null>(null)
  const [pageRaw, setPage] = useState(0)

  if (readings.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-stone-500">
        Henüz okuma yok
      </p>
    )
  }

  const diffById = new Map<number, Interval>()
  for (const it of intervals) if (it.to.id !== undefined) diffById.set(it.to.id, it)

  const newestFirst = [...readings].reverse()
  const pageCount = Math.ceil(newestFirst.length / PAGE_SIZE)
  const page = Math.min(pageRaw, pageCount - 1)
  const start = page * PAGE_SIZE
  const rows = newestFirst.slice(start, start + PAGE_SIZE)

  function goTo(p: number) {
    setPage(p)
    setEditing(null)
    setConfirming(null)
  }

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-sm">
          <thead className="border-b border-stone-200">
            <tr>
              <th className={th}>Tarih</th>
              <th className={`${th} text-right`}>Sayaç</th>
              <th className={`${th} text-right`}>Tüketim</th>
              <th className={th}>Not</th>
              <th className={th}>
                <span className="sr-only">İşlemler</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {rows.map((r) => {
              const id = r.id!
              const it = diffById.get(id)

              if (editing === id) {
                return (
                  <tr key={id}>
                    <td colSpan={5} className="py-3">
                      <ReadingForm
                        compact
                        initial={r}
                        submitLabel="Kaydet"
                        onCancel={() => setEditing(null)}
                        onSubmit={async (next) => {
                          await updateReading(id, next)
                          setEditing(null)
                        }}
                      />
                    </td>
                  </tr>
                )
              }

              return (
                <tr key={id} className="hover:bg-stone-50">
                  <td className={`${td} whitespace-nowrap text-stone-700`}>{formatDateTime(r.readAt)}</td>
                  <td className={`${td} whitespace-nowrap text-right font-medium tabular-nums text-stone-900`}>
                    {formatM3(r.value)}
                  </td>
                  <td className={`${td} whitespace-nowrap text-right tabular-nums`}>
                    {it === undefined ? (
                      <span className="text-stone-400">—</span>
                    ) : it.valid ? (
                      <span className="text-stone-700">+{formatM3(it.consumption)}</span>
                    ) : (
                      <span className="text-xs text-amber-700" title="Sayaç geriye gitmiş; bu dönem tüketime katılmadı">
                        sayaç geriledi
                      </span>
                    )}
                  </td>
                  <td className={`${td} max-w-40 truncate text-stone-500`} title={r.note}>
                    {r.note}
                  </td>
                  <td className={`${td} whitespace-nowrap text-right`}>
                    {confirming === id ? (
                      <span className="inline-flex gap-1">
                        <button className={buttonClass.danger} onClick={() => deleteReading(id)}>
                          Sil
                        </button>
                        <button className={buttonClass.ghost} onClick={() => setConfirming(null)}>
                          Vazgeç
                        </button>
                      </span>
                    ) : (
                      <span className="inline-flex gap-1">
                        <button
                          className={buttonClass.ghost}
                          onClick={() => {
                            setConfirming(null)
                            setEditing(id)
                          }}
                        >
                          Düzenle
                        </button>
                        <button className={`${buttonClass.ghost} hover:text-red-600`} onClick={() => setConfirming(id)}>
                          Sil
                        </button>
                      </span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-stone-200 pt-3 text-xs text-stone-500">
        <span className="tabular-nums">
          {start + 1}–{start + rows.length} / {newestFirst.length}
        </span>
        {pageCount > 1 && (
          <div className="flex items-center gap-1">
            <button className={buttonClass.ghost} onClick={() => goTo(page - 1)} disabled={page === 0}>
              Önceki
            </button>
            <span className="px-1 tabular-nums">
              {page + 1} / {pageCount}
            </span>
            <button className={buttonClass.ghost} onClick={() => goTo(page + 1)} disabled={page >= pageCount - 1}>
              Sonraki
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
