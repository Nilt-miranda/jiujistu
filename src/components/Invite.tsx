import { Copy, RefreshCw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Invite() {
  const [code, setCode] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    supabase.rpc('my_invite_code').then(({ data }) => setCode(data ?? ''))
  }, [])

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setMessage('Código copiado.')
    } catch {
      setMessage('Não deu para copiar. Anote o código.')
    }
  }

  async function renew() {
    if (!confirm('O código atual deixa de funcionar. Gerar outro?')) return
    const { data, error } = await supabase.rpc('new_invite_code')
    if (error) return setMessage('Não foi possível gerar outro código.')
    setCode(data)
    setMessage('Código novo gerado.')
  }

  if (!code) return null
  return (
    <section className="space-y-2 rounded-2xl border border-line bg-card p-4">
      <h2 className="font-bold">Seu código de convite</h2>
      <p className="font-mono text-2xl font-black tracking-widest">{code}</p>
      <p className="text-sm text-zinc-500">Quem entrar com ele aparece como seu convidado.</p>
      <div className="flex gap-4 text-sm text-zinc-300">
        <button onClick={copy} className="flex items-center gap-1 py-1"><Copy size={16} />Copiar</button>
        <button onClick={renew} className="flex items-center gap-1 py-1"><RefreshCw size={16} />Gerar outro</button>
      </div>
      {message && <p role="status" className="text-sm text-ok">{message}</p>}
    </section>
  )
}
