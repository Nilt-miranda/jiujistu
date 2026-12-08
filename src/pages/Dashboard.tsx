import { Dumbbell, PlusCircle, Shirt } from 'lucide-react'
import { Link } from 'react-router-dom'
import Avatar from '../components/Avatar'
import Belt from '../components/Belt'
import Grappling from '../components/Grappling'
import Mark from '../components/Mark'
import WorkoutCard from '../components/WorkoutCard'
import { useData } from '../lib/data'
import { isoDate } from '../lib/format'

export default function Dashboard() {
  const { userId, profiles, workouts, nameOf } = useData()
  const today = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })
  const year = isoDate().slice(0, 4)
  const people =[...profiles].sort((a, b) => Number(b.id === userId) - Number(a.id === userId))

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-wide text-zinc-500">{today}</p>
          <p className="text-xl font-bold">Bora treinar, {nameOf(userId)}?&nbsp;🥋</p>
        </div>
        <h1 className="shrink-0"><Mark className="w-16" /></h1>
      </header>
      <p className="text-sm text-zinc-400"><b className="text-white">{workouts.length}</b> {workouts.length === 1 ? 'treino registrado' : 'treinos registrados'} na nossa jornada</p>
      <div className="grid grid-cols-2 gap-3">
        {people.map((p) => {
          const mine = workouts.filter((w) => w.user_id === p.id)
          const yearRolls = mine.filter((w) => w.workout_date.startsWith(year)).reduce((sum, w) => sum + (w.rolls ?? 0), 0)
          return (
            <div key={p.id} className="rounded-2xl border border-line bg-card p-4">
              <div className="mb-2 flex items-center gap-2">
                <Avatar profile={p} className="size-11" />
                <div className="min-w-0 space-y-1">
                  <p className="truncate text-sm font-semibold uppercase text-zinc-400">{p.name}</p>
                  <Belt belt={p.belt} />
                </div>
              </div>
              <p className="text-4xl font-black">{mine.length}</p>
              <p className="text-sm text-zinc-500">{mine.length === 1 ? 'treino' : 'treinos'}</p>
              <p className="mt-2 flex gap-3 text-sm text-zinc-300">
                <span className="flex items-center gap-1" title="Jiu-Jitsu"><Shirt size={14} />{mine.filter((w) => w.modalities.includes('JIU_JITSU')).length}</span>
                <span className="flex items-center gap-1" title="Musculação"><Dumbbell size={14} />{mine.filter((w) => w.modalities.includes('MUSCULACAO')).length}</span>
              </p>
              <p className="mt-2 flex items-center gap-1 text-xs whitespace-nowrap text-zinc-300">
                <Grappling />
                <b className="text-sm">{yearRolls}</b>
                <span className="text-zinc-500">{yearRolls === 1 ? 'róla' : 'rólas'} em {year}</span>
              </p>
              {p.invited_by &&<p className="mt-2 text-xs text-zinc-500">Convite de {nameOf(p.invited_by)}</p>}
            </div>
          )
        })}
      </div>
      <Link to="/checkin" className="btn"><PlusCircle size={20} />Registrar treino</Link>
      <section className="space-y-3">
        <h2 className="font-bold">Últimos treinos</h2>
        {workouts.length === 0 && <p className="text-sm text-zinc-500">Nenhum treino ainda. O primeiro check-in aparece aqui.</p>}
        {people.map((p) => (
          <div key={p.id} className="space-y-3">
            {workouts.filter((w) => w.user_id === p.id).slice(0, 3).map((w) => <WorkoutCard key={w.id} w={w} />)}
          </div>
        ))}
      </section>
    </div>
  )
}
