import type { Session } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import { DataProvider } from './lib/data'
import { configured, supabase } from './lib/supabase'
import CheckIn from './pages/CheckIn'
import Dashboard from './pages/Dashboard'
import Gallery from './pages/Gallery'
import History from './pages/History'
import Login from './pages/Login'
import Reports from './pages/Reports'
import Settings from './pages/Settings'
import Signup from './pages/Signup'
import WorkoutDetail from './pages/WorkoutDetail'

export default function App() {
  const [session, setSession] = useState<Session | null>()

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  if (!configured)
    return <p className="p-8 text-center">Configure o arquivo <code>.env</code> (veja o README).</p>
  if (session === undefined) return <p className="p-8 text-center text-zinc-400">Carregando…</p>
  if (!session)
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Signup />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    )

  return (
    <DataProvider key={session.user.id} userId={session.user.id}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/checkin" element={<CheckIn />} />
          <Route path="/historico" element={<History />} />
          <Route path="/galeria" element={<Gallery />} />
          <Route path="/treino/:id" element={<WorkoutDetail />} />
          <Route path="/ajustes" element={<Settings />} />
          <Route path="/ajustes/relatorios" element={<Reports />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </DataProvider>
  )
}
