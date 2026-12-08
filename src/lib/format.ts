import { MODALITY, type Workout } from './types'

const pad = (n: number) => String(n).padStart(2, '0')
export const isoDate = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const nowTime = (d = new Date()) => `${pad(d.getHours())}:${pad(d.getMinutes())}`

export function dayLabel(date: string) {
  const y = new Date()
  y.setDate(y.getDate() - 1)
  if (date === isoDate()) return 'Hoje'
  if (date === isoDate(y)) return 'Ontem'
  return new Date(`${date}T12:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}

export const rolas = (n: number) => `${n} ${n === 1 ? 'róla' : 'rólas'}`

export const describe = (w: Workout) =>
  w.modalities
    .map((m) =>
      m === 'JIU_JITSU' ? `${MODALITY[m]} (${w.training_type === 'GI' ? 'Gi' : 'No-Gi'} · ${rolas(w.rolls ?? 0)})` : MODALITY[m],
    )
    .join(' + ')
