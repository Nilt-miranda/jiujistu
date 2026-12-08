import type { Workout } from './types'

export const yearOf = (w: Workout) => w.workout_date.slice(0, 4)
export const MONTHS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']

const sumRolls = (list: Workout[]) => list.reduce((sum, w) => sum + (w.rolls ?? 0), 0)

export function summarize(list: Workout[]) {
  const jiu = list.filter((w) => w.modalities.includes('JIU_JITSU'))
  return {
    total: list.length,
    days: new Set(list.map((w) => w.workout_date)).size,
    rolls: sumRolls(list),
    jiu: jiu.length,
    gi: jiu.filter((w) => w.training_type === 'GI').length,
    noGi: jiu.filter((w) => w.training_type === 'NO_GI').length,
    gym: list.filter((w) => w.modalities.includes('MUSCULACAO')).length,
  }
}

export type Measure = 'total' | 'rolls'

// 12 posições, de janeiro a dezembro
export const byMonth = (list: Workout[], measure: Measure) =>
  MONTHS.map((_, i) => {
    const month = list.filter((w) => Number(w.workout_date.slice(5, 7)) === i + 1)
    return measure === 'rolls' ? sumRolls(month) : month.length
  })
