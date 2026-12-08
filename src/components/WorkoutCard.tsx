import { Dumbbell, Shirt } from 'lucide-react'
import { Link } from 'react-router-dom'
import Avatar from './Avatar'
import { useData } from '../lib/data'
import { dayLabel, describe } from '../lib/format'
import type { Workout } from '../lib/types'

export default function WorkoutCard({ w }: { w: Workout }) {
  const { profiles, nameOf } = useData()
  const Icon = w.modalities.includes('JIU_JITSU') ? Shirt : Dumbbell
  return (
    <Link to={`/treino/${w.id}`} className="flex items-center gap-3 rounded-2xl border border-line bg-card p-3">
      {w.photo ? (
        <img src={w.photo} alt="" loading="lazy" className="size-16 shrink-0 rounded-xl object-cover" />
      ) : (
        <span className="grid size-16 shrink-0 place-items-center rounded-xl bg-line text-zinc-400"><Icon /></span>
      )}
      <span className="min-w-0">
        <span className="flex items-center gap-2 font-semibold">
          <Avatar profile={profiles.find((p) => p.id === w.user_id)} className="size-6 text-xs" />
          {nameOf(w.user_id)}
        </span>
        <span className="block text-sm text-zinc-300">{describe(w)}</span>
        <span className="block text-sm text-zinc-500">{dayLabel(w.workout_date)} · {w.workout_time.slice(0, 5)}</span>
      </span>
    </Link>
  )
}
