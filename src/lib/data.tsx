import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { BUCKET, supabase } from './supabase'
import type { Profile, Workout } from './types'

interface Data {
  userId: string
  profiles: Profile[]
  workouts: Workout[]
  loading: boolean
  error: string
  reload: () => Promise<void>
  nameOf: (id: string) => string
}
const Ctx = createContext<Data>(null!)
export const useData = () => useContext(Ctx)

// o bucket é privado: cada foto precisa de um link temporário
async function signedUrls(paths: string[]) {
  if (!paths.length) return new Map<string | null, string>()
  const { data } = await supabase.storage.from(BUCKET).createSignedUrls(paths, 60 * 60 * 12)
  return new Map(data?.map((s) => [s.path, s.signedUrl]))
}

async function fetchProfiles() {
  const { data, error } = await supabase.from('profiles').select('id,name,belt,invited_by,avatar_path').order('name')
  if (error) throw error
  const people = data as Profile[]
  const urls = await signedUrls(people.flatMap((p) => (p.avatar_path ? [p.avatar_path] : [])))
  people.forEach((p) => { if (p.avatar_path) p.avatar = urls.get(p.avatar_path) ?? undefined })
  return people
}

async function fetchWorkouts() {
  const all: Workout[] = []
  // pagina para não esbarrar no limite de linhas por consulta
  for (let from = 0; ; from += 500) {
    const { data, error } = await supabase
      .from('workouts').select('*')
      .order('workout_date', { ascending: false })
      .order('workout_time', { ascending: false })
      .order('id')
      .range(from, from + 499)
    if (error) throw error
    all.push(...(data as Workout[]))
    if (data.length < 500) break
  }
  const urls = await signedUrls(all.flatMap((w) => (w.photo_url ? [w.photo_url] : [])))
  all.forEach((w) => { if (w.photo_url) w.photo = urls.get(w.photo_url) ?? undefined })
  return all
}

export function DataProvider({ userId, children }: { userId: string; children: ReactNode }) {
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [workouts, setWorkouts] = useState<Workout[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const reload = useCallback(async () => {
    try {
      const [p, w] = await Promise.all([fetchProfiles(), fetchWorkouts()])
      setProfiles(p)
      setWorkouts(w)
      setError('')
    } catch {
      setError('Não foi possível carregar os treinos. Confira sua conexão.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    reload()
    // atualiza ao voltar para o app (ex.: a outra pessoa fez check-in)
    const onFocus = () => document.visibilityState === 'visible' && reload()
    document.addEventListener('visibilitychange', onFocus)
    return () => document.removeEventListener('visibilitychange', onFocus)
  }, [reload])

  const nameOf = (id: string) => profiles.find((p) => p.id === id)?.name ?? '—'
  return <Ctx.Provider value={{ userId, profiles, workouts, loading, error, reload, nameOf }}>{children}</Ctx.Provider>
}
