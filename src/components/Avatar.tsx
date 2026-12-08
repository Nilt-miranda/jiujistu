import type { Profile } from '../lib/types'

export default function Avatar({ profile, className }: { profile?: Profile; className: string }) {
  const shape = `${className} shrink-0 rounded-full`
  if (profile?.avatar) return <img src={profile.avatar} alt="" className={`${shape} object-cover`} />
  return (
    <span aria-hidden className={`${shape} grid place-items-center bg-line font-bold text-zinc-300`}>
      {Array.from(profile?.name ?? '')[0]?.toUpperCase()}
    </span>
  )
}
