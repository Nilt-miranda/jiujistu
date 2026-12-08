import { ArrowLeft } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import BeltPicker from '../components/BeltPicker'
import FormError from '../components/FormError'
import Logo from '../components/Logo'
import { supabase } from '../lib/supabase'
import type { BeltColor } from '../lib/types'
import { toEmail, USERNAME } from '../lib/username'
import { firstProblem } from '../lib/validate'

const signUpErrors: Record<string, string> = {
  user_already_exists: 'Esse usuário já existe.',
  signup_disabled: 'O cadastro está desligado no momento.',
  weak_password: 'Senha fraca. Use ao menos 6 caracteres.',
}

export default function Signup() {
  const [belt, setBelt] = useState<BeltColor>('branca')
  const [needsCode, setNeedsCode] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [user, setUser] = useState('')
  const [suggestion, setSuggestion] = useState('')

  useEffect(() => {
    supabase.rpc('needs_invite').then(({ data }) => setNeedsCode(data !== false))
  }, [])

  const validUser = (name: string) => name.length >= 3 && USERNAME.test(name)

  // se já existe, guarda uma sugestão livre (nilton1, nilton2…) e devolve true
  async function isTaken(name: string) {
    const { data } = await supabase.rpc('free_username', { p_user: name })
    const taken = Boolean(data) && data !== name.toLowerCase()
    setSuggestion(taken ? data : '')
    return taken
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const problem = firstProblem(e.currentTarget)
    if (problem) return setError(problem)
    const form = new FormData(e.currentTarget)
    const text = (k: string) => String(form.get(k) ?? '').trim()
    const login = user.trim()
    const code = text('code')
    if (!validUser(login))
      return setError('No usuário, use ao menos 3 letras ou números, sem espaços nem acentos.')
    if (!text('name')) return setError('Escreva seu nome.')
    setBusy(true)
    setError('')

    if (await isTaken(login)) return setBusy(false)
    if (needsCode) {
      const check = await supabase.rpc('invite_ok', { p_code: code })
      if (!check.data) {
        setBusy(false)
        return setError(check.error ? 'Não foi possível conferir o convite. Tente de novo.' : 'Código de convite inválido.')
      }
    }
    const { data, error } = await supabase.auth.signUp({
      email: toEmail(login),
      password: String(form.get('password')),
      options: { data: { name: text('name'), belt, invite_code: code } },
    })
    if (error) setError(signUpErrors[error.code ?? ''] ?? `Não foi possível criar a conta (${error.code ?? 'sem conexão'}).`)
    else if (!data.session) setError('A conta ficou aguardando confirmação. Desligue "Confirm email" no Supabase.')
    setBusy(false)
  }

  return (
    <form onSubmit={submit} noValidate className="mx-auto max-w-sm space-y-4 px-6 py-6">
      <Link to="/login" className="flex w-fit items-center gap-2 py-1 text-sm text-zinc-400"><ArrowLeft size={18} />Voltar para entrar</Link>
      <Logo className="mx-auto size-32" />
      <h1 className="text-center text-2xl font-bold">Criar conta</h1>
      <label className="block text-sm text-zinc-400">Seu nome (aparece no app)
        <input className="field mt-1 text-white" name="name" data-label="seu nome" autoComplete="name" maxLength={30} required />
      </label>
      <div>
        <label className="block text-sm text-zinc-400">Usuário (para entrar)
          <input className="field mt-1 text-white" name="user" data-label="o usuário" autoComplete="username" autoCapitalize="none" maxLength={20} required
            value={user} onChange={(e) => { setUser(e.target.value); setSuggestion('') }}
            onBlur={() => validUser(user.trim()) && isTaken(user.trim())} />
        </label>
        {suggestion && (
          <p role="alert" className="mt-1 text-sm text-red-400">
            Esse usuário já existe.{' '}
            <button type="button" className="font-semibold text-ok underline" onClick={() => { setUser(suggestion); setSuggestion('') }}>
              Usar {suggestion}
            </button>
          </p>
        )}
      </div>
      <label className="block text-sm text-zinc-400">Senha (6 caracteres ou mais)
        <input className="field mt-1 text-white" name="password" data-label="a senha" type="password" autoComplete="new-password" minLength={6} required />
      </label>
      <fieldset>
        <legend className="mb-1 text-sm text-zinc-400">Sua faixa</legend>
        <BeltPicker value={belt} onChange={setBelt} />
      </fieldset>
      {needsCode && (
        <label className="block text-sm text-zinc-400">Código de convite
          <input className="field mt-1 uppercase text-white" name="code" data-label="o código de convite" autoComplete="off" required />
        </label>
      )}
      <FormError message={error} />
      <button className="btn" disabled={busy}>{busy ? 'Criando…' : 'Criar conta'}</button>
    </form>
  )
}
