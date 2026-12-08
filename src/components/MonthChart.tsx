import { useState } from 'react'
import { MONTHS } from '../lib/report'

interface Series { year: string; values: number[] }

// Barras por mês: o ano escolhido em verde e o anterior, quando existe, em cinza.
export default function MonthChart({ now, before, unit }: { now: Series; before?: Series; unit: [string, string] }) {
  const [month, setMonth] = useState(() => new Date().getMonth())
  const series = before ? [before, now] : [now]
  const max = Math.max(1, ...series.flatMap((s) => s.values))
  const count = (n: number) => `${n} ${n === 1 ? unit[0] : unit[1]}`
  const color = (s: Series) => (s === now ? 'bg-(--chart-now)' : 'bg-(--chart-before)')

  return (
    <div className="space-y-3">
      <p aria-live="polite" className="text-sm text-zinc-400">
        <b className="text-white">{MONTHS[month]}</b>
        {[...series].reverse().map((s) => <span key={s.year}> · {s.year}: <b className="text-white">{count(s.values[month])}</b></span>)}
      </p>
      <div>
        <p className="text-xs text-zinc-500">{max}</p>
        <div className="flex h-32 items-stretch border-y border-line">
          {MONTHS.map((name, i) => (
            <button key={name} type="button" onClick={() => setMonth(i)} onMouseEnter={() => setMonth(i)} onFocus={() => setMonth(i)}
              aria-label={`${name}: ${series.map((s) => `${count(s.values[i])} em ${s.year}`).join(', ')}`}
              className={`flex min-w-0 flex-1 items-end justify-center gap-0.5 ${i === month ? 'bg-line/50' : ''}`}>
              {series.map((s) => (
                <span key={s.year} className={`w-2 rounded-t ${color(s)}`} style={{ height: `${(s.values[i] / max) * 100}%` }} />
              ))}
            </button>
          ))}
        </div>
        <div aria-hidden className="mt-1 flex text-center text-xs text-zinc-500">
          {MONTHS.map((name) => <span key={name} className="flex-1">{name[0]}</span>)}
        </div>
      </div>
      {before && (
        <div className="flex gap-4 text-xs text-zinc-400">
          {[now, before].map((s) => <span key={s.year} className="flex items-center gap-1.5"><span className={`size-2.5 rounded-sm ${color(s)}`} />{s.year}</span>)}
        </div>
      )}
    </div>
  )
}
