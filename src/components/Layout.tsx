import { History, Home, Images, PlusCircle, Settings } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { useData } from '../lib/data'
import { supabase } from '../lib/supabase'

const links = [
  { to: '/', label: 'Início', Icon: Home },
  { to: '/checkin', label: 'Check-in', Icon: PlusCircle },
  { to: '/historico', label: 'Histórico', Icon: History },
  { to: '/galeria', label: 'Jornada', Icon: Images },
  { to: '/ajustes', label: 'Ajustes', Icon: Settings },
]

export default function Layout() {
  const { userId, profiles, loading, error, reload } = useData()
  if (!loading && !error && !profiles.some((p) => p.id === userId))
    return (
      <div className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-4 px-6 text-center">
        <p className="text-zinc-300">Esta conta não faz parte do grupo. Saia e crie uma conta com um código de convite.</p>
        <button className="btn" onClick={() => supabase.auth.signOut()}>Sair</button>
      </div>
    )
  return (
    <div className="mx-auto min-h-dvh max-w-md px-4 pt-6 pb-28">
      {error && (
        <button onClick={reload} className="mb-4 w-full rounded-xl bg-red-950 p-3 text-sm text-red-200">
          {error} Toque para tentar de novo.
        </button>
      )}
      {loading ? <p className="py-20 text-center text-zinc-400">Carregando…</p> : <Outlet />}
      <nav className="fixed inset-x-0 bottom-0 border-t border-line bg-mat/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <div className="mx-auto grid max-w-md grid-cols-5">
          {links.map(({ to, label, Icon }) => (
            <NavLink key={to} to={to} end={to === '/'}
              className={({ isActive }) => `flex flex-col items-center gap-1 py-3 text-xs ${isActive ? 'text-ok' : 'text-zinc-500'}`}>
              <Icon size={22} />{label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
