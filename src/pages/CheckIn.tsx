import { Camera, Check, Dumbbell, Minus, Plus, Shirt } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import FormError from '../components/FormError'
import { useData } from '../lib/data'
import { isoDate, nowTime } from '../lib/format'
import { compress } from '../lib/photo'
import { BUCKET, supabase } from '../lib/supabase'
import type { Modality, TrainingType } from '../lib/types'
import { firstProblem } from '../lib/validate'

const pill = (on: boolean) =>
  `flex flex-1 items-center justify-center gap-2 rounded-xl border px-3 py-3 font-semibold ${on ? 'border-ok bg-ok/15 text-ok' : 'border-line bg-card text-zinc-400'}`
const step = 'grid w-14 shrink-0 place-items-center rounded-xl border border-line bg-card text-zinc-300'
const NO_PHOTO = 'Adicione a foto do treino.'

export default function CheckIn() {
  const { userId, nameOf, reload } = useData()
  const [modalities, setModalities] = useState<Modality[]>([])
  const [type, setType] = useState<TrainingType>('GI')
  const [rolls, setRolls] = useState('0')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState<string | null>(null)

  useEffect(() => {
    if (!file) return setPreview('')
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  const jiu = modalities.includes('JIU_JITSU')
  // um check-in por modalidade: marcar uma desmarca a outra
  const choose = (m: Modality) => setModalities([m])
  const bump = (d: number) => setRolls((r) => String(Math.min(50, Math.max(0, Number(r || 0) + d))))

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!modalities.length) return setError('Marque o que você treinou.')
    const problem = firstProblem(e.currentTarget)
    if (problem) return setError(problem)
    if (!file) return setError(NO_PHOTO)
    const form = new FormData(e.currentTarget)
    const text = (k: string) => String(form.get(k) ?? '').trim() || null
    setBusy(true)
    setError('')

    const id = crypto.randomUUID()
    const path = `${userId}/${id}/${crypto.randomUUID()}.jpg`
    try {
      const up = await supabase.storage.from(BUCKET).upload(path, await compress(file), { contentType: 'image/jpeg' })
      if (up.error) throw new Error('A foto não subiu. Confira a conexão e tente de novo.')
      const { error } = await supabase.from('workouts').insert({
        id,
        user_id: userId,
        workout_date: text('date'),
        workout_time: text('time'),
        modalities,
        training_type: jiu ? type : null,
        rolls: jiu ? Number(rolls) : null,
        academy: text('academy'),
        photo_url: path,
      })
      if (error) {
        await supabase.storage.from(BUCKET).remove([path])
        throw new Error('Não foi possível salvar o treino. Tente de novo.')
      }
    } catch (err) {
      setBusy(false)
      return setError(err instanceof Error ? err.message : 'Algo deu errado. Tente de novo.')
    }
    await reload()
    setBusy(false)
    setDone(id)
  }

  if (done)
    return (
      <div className="space-y-4 py-16 text-center">
        <span className="mx-auto grid size-20 place-items-center rounded-full bg-ok text-black"><Check size={44} /></span>
        <h1 className="text-2xl font-bold">Check-in realizado!</h1>
        <Link to={`/treino/${done}`} className="block text-zinc-300 underline">Ver treino</Link>
        <Link to="/" className="btn">Voltar ao início</Link>
      </div>
    )

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <h1 className="text-2xl font-bold">Registrar treino</h1>
      <p className="text-sm text-zinc-500">{nameOf(userId)}</p>
      <fieldset>
        <legend className="mb-2 text-sm text-zinc-400">O que você treinou?</legend>
        <div className="flex gap-2">
          <button type="button" aria-pressed={jiu} className={pill(jiu)} onClick={() => choose('JIU_JITSU')}><Shirt size={18} />Jiu-Jitsu</button>
          <button type="button" aria-pressed={modalities.includes('MUSCULACAO')} className={pill(modalities.includes('MUSCULACAO'))} onClick={() => choose('MUSCULACAO')}><Dumbbell size={18} />Musculação</button>
        </div>
      </fieldset>
      {jiu && (
        <>
          <div className="flex gap-2">
            <button type="button" aria-pressed={type === 'GI'} className={pill(type === 'GI')} onClick={() => setType('GI')}>Gi</button>
            <button type="button" aria-pressed={type === 'NO_GI'} className={pill(type === 'NO_GI')} onClick={() => setType('NO_GI')}>No-Gi</button>
          </div>
          <div>
            <label htmlFor="rolls" className="mb-1 block text-sm text-zinc-400">Quantos rólas?</label>
            <div className="flex gap-2">
              <button type="button" className={step} onClick={() => bump(-1)} aria-label="Menos um róla"><Minus size={20} /></button>
              <input id="rolls" className="field text-center text-xl font-bold" type="number" inputMode="numeric"
                min={0} max={50} required data-label="a quantidade de rólas" value={rolls}
                onFocus={(e) => e.target.select()} onChange={(e) => setRolls(e.target.value)} />
              <button type="button" className={step} onClick={() => bump(1)} aria-label="Mais um róla"><Plus size={20} /></button>
            </div>
          </div>
        </>
      )}
      <div className="grid grid-cols-2 gap-2">
        <label className="text-sm text-zinc-400">Data<input className="field mt-1 text-white" type="date" name="date" data-label="a data"defaultValue={isoDate()} max={isoDate()} required /></label>
        <label className="text-sm text-zinc-400">Horário<input className="field mt-1 text-white" type="time" name="time" data-label="o horário"defaultValue={nowTime()} required /></label>
      </div>
      <input className="field" name="academy" placeholder="Academia (opcional)" maxLength={80} />
      <label className={`block cursor-pointer overflow-hidden rounded-2xl border border-dashed bg-card text-center text-zinc-400 ${error === NO_PHOTO && !file ? 'border-red-400' : 'border-line'}`}>
        {preview ? <img src={preview} alt="Prévia" className="max-h-64 w-full object-cover" /> : <span className="flex items-center justify-center gap-2 py-8"><Camera />Adicionar foto do treino</span>}
        <input type="file" accept="image/*" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      </label>
      {file && <p className="text-center text-sm text-zinc-500">Toque na foto para trocar</p>}
      <FormError message={error} />
      <button className="btn" disabled={busy}>{busy ? 'Salvando…' : 'Confirmar treino'}</button>
    </form>
  )
}
