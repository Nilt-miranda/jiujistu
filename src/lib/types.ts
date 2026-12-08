export type Modality = 'JIU_JITSU' | 'MUSCULACAO'
export type TrainingType = 'GI' | 'NO_GI'
export const BELTS = {
  branca: { label: 'Branca', color: '#f4f4f5' },
  azul: { label: 'Azul', color: '#2563eb' },
  roxa: { label: 'Roxa', color: '#7e22ce' },
  marrom: { label: 'Marrom', color: '#854d0e' },
  preta: { label: 'Preta', color: '#000000' },
}
export type BeltColor = keyof typeof BELTS
export interface Profile {
  id: string
  name: string
  belt: BeltColor
  invited_by: string | null
  avatar_path: string | null
  avatar?: string // URL assinada, só no front
}
export interface Workout {
  id: string
  user_id: string
  workout_date: string
  workout_time: string
  modalities: Modality[]
  training_type: TrainingType | null
  rolls: number | null
  academy: string | null
  photo_url: string
  photo?: string // URL assinada, só no front
}
export const MODALITY: Record<Modality, string> = { JIU_JITSU: 'Jiu-Jitsu', MUSCULACAO: 'Musculação' }
