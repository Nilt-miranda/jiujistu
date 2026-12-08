import { useState } from 'react'
import WorkoutCard from '../components/WorkoutCard'
import { useData } from '../lib/data'
import { MODALITY, type Modality } from '../lib/types'

export default function History() {
  const { profiles, workouts } = useData()
  const [person, setPerson] = useState('')
  const [modality, setModality] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')

  const list = workouts.filter(
    (w) =>
      (!person || w.user_id === person) &&
      (!modality || w.modalities.includes(modality as Modality)) &&
      (!from || w.workout_date >= from) &&
      (!to || w.workout_date <= to),
  )

  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-bold">Histórico</h1>
      <div className="grid grid-cols-2 gap-2">
        <select className="field" value={person} onChange={(e) => setPerson(e.target.value)} aria-label="Pessoa">
          <option value="">Todos</option>
          {profiles.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <select className="field" value={modality} onChange={(e) => setModality(e.target.value)} aria-label="Modalidade">
          <option value="">Tudo</option>
          {Object.entries(MODALITY).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <label className="text-sm text-zinc-400">De<input type="date" className="field mt-1 text-white" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
        <label className="text-sm text-zinc-400">Até<input type="date" className="field mt-1 text-white" value={to} onChange={(e) => setTo(e.target.value)} /></label>
      </div>
      <p className="text-sm text-zinc-500">{list.length} {list.length === 1 ? 'treino' : 'treinos'}</p>
      {list.map((w) => <WorkoutCard key={w.id} w={w} />)}
    </div>
  )
}
