import { Camera, ChartColumn, ChevronRight, LogOut, Moon, Sun } from 'lucide-react'
import { useState, type ChangeEvent } from 'react'
import { Link } from 'react-router-dom'
import Avatar from '../components/Avatar'
import Belt from '../components/Belt'
import BeltPicker from '../components/BeltPicker'
import Invite from '../components/Invite'
import { useData } from '../lib/data'
import { compress } from '../lib/photo'
import { BUCKET, supabase } from '../lib/supabase'
import { applyTheme, savedTheme, type Theme } from '../lib/theme'
import type { BeltColor } from '../lib/types'

const themes = [
  { id: 'dark', label: 'Escuro', Icon: Moon },
  { id: 'light', label: 'Claro', Icon: Sun },
] as const

export default function Settings() {
  const { userId, profiles, nameOf, reload } = useData()
  const [theme, setTheme] = useState<Theme>(savedTheme)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [photoError, setPhotoError] = useState('')
  const me = profiles.find((p) => p.id === userId)
  const belt = me?.belt ?? 'branca'

  // com arquivo, envia a foto nova; com null, remove a atual
  async function changePhoto(file: File | null) {
    const old = me?.avatar_path
    const path = file ? `${userId}/avatar/${crypto.randomUUID()}.jpg` : null
    setBusy(true)
    setPhotoError('')
    try {
      if (file && path) {
        const up = await supabase.storage.from(BUCKET).upload(path, await compress(file, 512), { contentType: 'image/jpeg' })
        if (up.error) throw new Error('A foto não subiu. Confira a conexão e tente de novo.')
      }
      const { data, error } = await supabase.from('profiles').update({ avatar_path: path }).eq('id', userId).select('id')
      if (error || !data.length) {
        if (path) await supabase.storage.from(BUCKET).remove([path])
        throw new Error('Não foi possível salvar a foto.')
      }
      if (old) await supabase.storage.from(BUCKET).remove([old])
      await reload()
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Algo deu errado. Tente de novo.')
    }
    setBusy(false)
  }

  function pickPhoto(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = '' // permite escolher o mesmo arquivo de novo
    if (file) changePhoto(file)
  }

  async function changeBelt(next: BeltColor) {
    if (next === belt) return
    setBusy(true)
    setError('')
    const { data, error } = await supabase.from('profiles').update({ belt: next }).eq('id', userId).select('id')
    if (error || !data.length) setError('Não foi possível trocar a faixa.')
    else await reload()
    setBusy(false)
  }

  function changeTheme(next: Theme) {
    applyTheme(next)
    setTheme(next)
  }

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Ajustes</h1>
      <section className="flex items-center gap-4">
        <label className="relative cursor-pointer rounded-full focus-within:outline-2 focus-within:outline-ok">
          <Avatar profile={me} className="size-24 text-3xl" />
          <span className="absolute right-0 bottom-0 grid size-8 place-items-center rounded-full border border-line bg-card"><Camera size={16} /></span>
          <input type="file" accept="image/*" aria-label="Escolher foto de perfil" className="sr-only" disabled={busy} onChange={pickPhoto} />
        </label>
        <div className="min-w-0 space-y-1">
          <p className="truncate text-lg font-bold">{nameOf(userId)}</p>
          <Belt belt={belt} />
          <p className="text-sm text-zinc-500">{busy ? 'Salvando…' : 'Toque na foto para trocar'}</p>
          {me?.avatar_path && (
            <button disabled={busy} onClick={() => changePhoto(null)} className="text-sm text-red-400 underline">Remover foto</button>
          )}
          {photoError && <p role="alert" className="text-sm text-red-400">{photoError}</p>}
        </div>
      </section>
      <Link to="/ajustes/relatorios" className="flex items-center gap-3 rounded-2xl border border-line bg-card p-4 font-semibold">
        <ChartColumn size={20} className="text-ok" />Relatórios do ano<ChevronRight size={18} className="ml-auto text-zinc-500" />
      </Link>
      <section className="space-y-2">
        <h2 className="font-bold">Sua faixa</h2>
        <BeltPicker value={belt} onChange={changeBelt} disabled={busy} />
        {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
      </section>
      <section className="space-y-2">
        <h2 className="font-bold">Aparência</h2>
        <div className="grid grid-cols-2 gap-2">
          {themes.map(({ id, label, Icon }) => (
            <button key={id} aria-pressed={theme === id} onClick={() => changeTheme(id)}
              className={`flex items-center justify-center gap-2 rounded-xl border py-3 font-semibold ${theme === id ? 'border-ok bg-ok/15 text-ok' : 'border-line bg-card text-zinc-400'}`}>
              <Icon size={18} />{label}
            </button>
          ))}
        </div>
      </section>
      <Invite />
      <button onClick={() => supabase.auth.signOut()} className="flex w-full items-center justify-center gap-2 rounded-2xl border border-line py-3 text-zinc-400">
        <LogOut size={18} />Sair da conta
      </button>
    </div>
  )
}
