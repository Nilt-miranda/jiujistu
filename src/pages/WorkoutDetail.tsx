import { ArrowLeft, Camera, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useData } from '../lib/data'
import { dayLabel, describe } from '../lib/format'
import { compress } from '../lib/photo'
import { BUCKET, supabase } from '../lib/supabase'

export default function WorkoutDetail() {
  const { id } = useParams()
  const { workouts, userId, nameOf, reload } = useData()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const w = workouts.find((x) => x.id === id)
  if (!w) return <p className="py-20 text-center text-zinc-400">Treino não encontrado.</p>

  async function changePhoto(file?: File) {
    if (!file || !w) return
    setBusy(true)
    setError('')
    const path = `${userId}/${w.id}/${crypto.randomUUID()}.jpg`
    try {
      const up = await supabase.storage.from(BUCKET).upload(path, await compress(file), { contentType: 'image/jpeg' })
      if (up.error) throw up.error
      const link = await supabase.from('workouts').update({ photo_url: path }).eq('id', w.id)
      if (link.error) {
        await supabase.storage.from(BUCKET).remove([path])
        throw link.error
      }
      await supabase.storage.from(BUCKET).remove([w.photo_url])
      await reload()
    } catch {
      setError('A foto não subiu. Tente novamente.')
    }
    setBusy(false)
  }

  async function remove() {
    if (!w || !confirm('Excluir este treino?')) return
    setBusy(true)
    const { error } = await supabase.from('workouts').delete().eq('id', w.id)
    if (error) {
      setBusy(false)
      return setError('Não foi possível excluir.')
    }
    await supabase.storage.from(BUCKET).remove([w.photo_url])
    navigate('/historico', { replace: true })
    await reload()
  }

  return (
    <div className="space-y-4">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-zinc-400"><ArrowLeft size={18} />Voltar</button>
      {w.photo && <img src={w.photo} alt="Foto do treino" className="w-full rounded-2xl" />}
      <div className="space-y-1 rounded-2xl border border-line bg-card p-4">
        <h1 className="text-xl font-bold">{nameOf(w.user_id)}</h1>
        <p>{describe(w)}</p>
        <p className="text-zinc-500">{dayLabel(w.workout_date)} · {w.workout_time.slice(0, 5)}</p>
        {w.academy && <p className="text-zinc-300">{w.academy}</p>}
      </div>
      {error && <p className="text-sm text-red-400">{error}</p>}
      {w.user_id === userId && (
        <>
          <label className="btn cursor-pointer"><Camera size={18} />{busy ? 'Aguarde…' : 'Trocar foto'}
            <input type="file" accept="image/*" className="sr-only" disabled={busy} onChange={(e) => changePhoto(e.target.files?.[0])} />
          </label>
          <button onClick={remove} disabled={busy} className="flex w-full items-center justify-center gap-2 py-2 text-red-400"><Trash2 size={18} />Excluir treino</button>
        </>
      )}
    </div>
  )
}
