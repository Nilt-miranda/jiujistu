import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import FormError from '../components/FormError'
import Logo from '../components/Logo'
import { supabase } from '../lib/supabase'
import { toEmail } from '../lib/username'
import { firstProblem } from '../lib/validate'

export default function Login() {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const problem = firstProblem(e.currentTarget)
    if (problem) return setError(problem)
    const form = new FormData(e.currentTarget)
    setBusy(true)
    setError('')
    const { error } = await supabase.auth.signInWithPassword({
      email: toEmail(String(form.get('user'))),
      password: String(form.get('password')),
    })
    if (error) setError('Não foi possível entrar. Confira usuário, senha e conexão.')
    setBusy(false)
  }

  return (
    <form onSubmit={submit} noValidate className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-4 px-6">
      <h1><Logo className="mx-auto size-48" /></h1>
      <p className="mb-4 text-center text-zinc-400">Nossa jornada no tatame.</p>
      <input className="field" name="user" data-label="o usuário" placeholder="Usuário" autoComplete="username" autoCapitalize="none" required />
      <input className="field" name="password" data-label="a senha" type="password" placeholder="Senha" autoComplete="current-password" required />
      <FormError message={error} />
      <button className="btn" disabled={busy}>{busy ? 'Entrando…' : 'Entrar'}</button>
      <Link to="/cadastro" className="py-2 text-center text-sm text-zinc-400 underline">Tenho um convite, criar conta</Link>
    </form>
  )
}
