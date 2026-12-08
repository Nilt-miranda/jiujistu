// O Supabase autentica por e-mail, então o usuário vira um endereço interno que nunca recebe mensagem.
const DOMAIN = 'jiurat.invalid'

export const USERNAME = /^[a-z0-9]+([._-][a-z0-9]+)*$/i

// quem já tinha conta com e-mail continua entrando com ele
export const toEmail = (login: string) => {
  const value = login.trim().toLowerCase()
  return value.includes('@') ? value : `${value}@${DOMAIN}`
}
