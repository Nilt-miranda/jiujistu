# Jiu Rat 🥋

Diário privado de treinos (Jiu-Jitsu e musculação) para um grupo pequeno de pessoas.

## Configurar o Supabase

1. Crie um projeto em https://supabase.com.
2. **SQL Editor**: execute, em ordem, os arquivos de `supabase/migrations/`.
3. **Authentication → Sign In / Providers**: ligue "Allow new users to sign up" e desligue "Confirm email".
4. Copie `.env.example` para `.env` e preencha com a URL do projeto e a chave **anon/publishable**.
   Nunca use a `service_role` no frontend.

A primeira conta criada no app entra sem convite: crie a sua logo depois do passo 3.
Depois disso, só entra quem tiver o código de um membro, e o app registra quem convidou.
Não há recuperação de senha por e-mail.

## Rodar

```bash
npm install
npm run dev
```

## Publicar (Vercel)

O build usa o `.env.production` (só a URL e a chave publishable, que são públicas).

```bash
npx vercel@latest login
npx vercel@latest --prod
```

Rode o segundo comando de novo sempre que quiser publicar mudanças.

## Instalar no celular

- **Android (Chrome):** menu ⋮ → "Instalar app" ou "Adicionar à tela inicial".
- **iPhone (Safari):** botão de compartilhar → "Adicionar à Tela de Início".

## Ainda não tem

- Edição dos dados de um treino (dá para trocar a foto, ou excluir e registrar de novo).
- Várias fotos por treino.
- Bloquear um membro pelo app (hoje é preciso apagar a conta no Supabase).
