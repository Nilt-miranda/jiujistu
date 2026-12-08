import { X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useData } from '../lib/data'
import { dayLabel } from '../lib/format'
import type { Workout } from '../lib/types'

export default function Gallery() {
  const { workouts, nameOf } = useData()
  const [open, setOpen] = useState<Workout | null>(null)
  const photos = workouts.filter((w) => w.photo)

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Nossa jornada</h1>
      {!photos.length && <p className="text-sm text-zinc-500">As fotos dos treinos aparecem aqui.</p>}
      <div className="grid grid-cols-2 gap-2">
        {photos.map((w) => (
          <button key={w.id} onClick={() => setOpen(w)} className="overflow-hidden rounded-2xl border border-line bg-card text-left">
            <img src={w.photo} alt={`Treino de ${nameOf(w.user_id)}`} loading="lazy" className="aspect-square w-full object-cover" />
            <span className="block p-2 text-sm"><b>{nameOf(w.user_id)}</b> <span className="text-zinc-500">· {dayLabel(w.workout_date)}</span></span>
          </button>
        ))}
      </div>
      {open && (
        <div role="dialog" aria-modal="true" onClick={() => setOpen(null)} className="fixed inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-black/95 p-4 text-[#fff]">
          <button aria-label="Fechar" className="absolute top-4 right-4 p-2"><X /></button>
          <img src={open.photo} alt="" className="max-h-[75dvh] max-w-full rounded-xl object-contain" />
          <p>{nameOf(open.user_id)} · {dayLabel(open.workout_date)}</p>
          <Link to={`/treino/${open.id}`} className="text-[#4ade80] underline">Ver treino</Link>
        </div>
      )}
    </div>
  )
}
