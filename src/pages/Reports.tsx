import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import MonthChart from '../components/MonthChart'
import { useData } from '../lib/data'
import { isoDate } from '../lib/format'
import { byMonth, MONTHS, summarize, yearOf, type Measure } from '../lib/report'

const chip = (on: boolean) =>
  `shrink-0 rounded-xl border px-4 py-2 text-sm font-semibold ${on ? 'border-ok bg-ok/15 text-ok' : 'border-line bg-card text-zinc-400'}`
const card = 'rounded-2xl border border-line bg-card p-4'

export default function Reports() {
  const { userId, profiles, workouts } = useData()
  const thisYear = isoDate().slice(0, 4)
  const years = [...new Set([thisYear, ...workouts.map(yearOf)])].sort().reverse()
  const [year, setYear] = useState(thisYear)
  const [person, setPerson] = useState(userId)
  const [measure, setMeasure] = useState<Measure>('total')

  const of = (id: string, y: string) => workouts.filter((w) => w.user_id === id && yearOf(w) === y)
  const lastYear = String(Number(year) - 1)
  const list = of(person, year)
  const previous = of(person, lastYear)
  const now = summarize(list)
  const before = previous.length ? summarize(previous) : null
  const people = [...profiles].sort((a, b) => Number(b.id === userId) - Number(a.id === userId))
  const ranking = profiles
    .map((p) => ({ ...p, ...summarize(of(p.id, year)) }))
    .sort((a, b) => b.total - a.total || b.rolls - a.rolls)

  const tiles = [
    { label: 'Treinos', key: 'total' },
    { label: 'Dias treinados', key: 'days' },
    { label: 'Rólas', key: 'rolls' },
    { label: 'Musculação', key: 'gym' },
    { label: 'Jiu-Jitsu com Gi', key: 'gi' },
    { label: 'Jiu-Jitsu No-Gi', key: 'noGi' },
  ] as const

  const monthsNow = byMonth(list, measure)
  const monthsBefore = byMonth(previous, measure)

  return (
    <div className="space-y-5">
      <Link to="/ajustes" className="flex w-fit items-center gap-1 text-zinc-400"><ArrowLeft size={18} />Ajustes</Link>
      <h1 className="text-2xl font-bold">Relatórios</h1>

      <div className="space-y-2">
        <div className="flex gap-2 overflow-x-auto" role="group" aria-label="Ano">
          {years.map((y) => <button key={y} aria-pressed={y === year} className={chip(y === year)} onClick={() => setYear(y)}>{y}</button>)}
        </div>
        {people.length > 1 && (
          <div className="flex gap-2 overflow-x-auto" role="group" aria-label="Pessoa">
            {people.map((p) => <button key={p.id} aria-pressed={p.id === person} className={chip(p.id === person)} onClick={() => setPerson(p.id)}>{p.name}</button>)}
          </div>
        )}
      </div>

      <dl className="grid grid-cols-2 gap-2">
        {tiles.map(({ label, key }) => (
          <div key={key} className={card}>
            <dt className="text-sm text-zinc-400">{label}</dt>
            <dd className="text-3xl font-black">{now[key]}</dd>
            {before && <dd className="text-xs text-zinc-500">em {lastYear}: {before[key]}</dd>}
          </div>
        ))}
      </dl>

      <section className={`${card} space-y-3`}>
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-bold">Mês a mês</h2>
          <div className="flex gap-1">
            <button aria-pressed={measure === 'total'} className={chip(measure === 'total')} onClick={() => setMeasure('total')}>Treinos</button>
            <button aria-pressed={measure === 'rolls'} className={chip(measure === 'rolls')} onClick={() => setMeasure('rolls')}>Rólas</button>
          </div>
        </div>
        <MonthChart
          now={{ year, values: monthsNow }}
          before={before ? { year: lastYear, values: monthsBefore } : undefined}
          unit={measure === 'total' ? ['treino', 'treinos'] : ['róla', 'rólas']}
        />
        <details className="text-sm">
          <summary className="cursor-pointer text-zinc-400">Ver em tabela</summary>
          <table className="mt-2 w-full text-right tabular-nums">
            <thead className="text-zinc-500">
              <tr><th className="text-left font-normal">Mês</th><th className="font-normal">{year}</th>{before && <th className="font-normal">{lastYear}</th>}</tr>
            </thead>
            <tbody>
              {MONTHS.map((name, i) => (
                <tr key={name}><td className="text-left">{name}</td><td>{monthsNow[i]}</td>{before && <td>{monthsBefore[i]}</td>}</tr>
              ))}
            </tbody>
          </table>
        </details>
      </section>

      {ranking.length > 1 && (
        <section className={`${card} space-y-2`}>
          <h2 className="font-bold">O grupo em {year}</h2>
          <table className="w-full text-right text-sm tabular-nums">
            <thead className="text-zinc-500">
              <tr><th className="text-left font-normal">Nome</th><th className="font-normal">Treinos</th><th className="font-normal">Rólas</th></tr>
            </thead>
            <tbody>
              {ranking.map((p) => (
                <tr key={p.id} className="border-t border-line">
                  <td className="py-2 text-left font-semibold">{p.name}</td><td>{p.total}</td><td>{p.rolls}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  )
}
