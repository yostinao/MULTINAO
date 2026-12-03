
import type {
  CharacterStats,
} from './character-stats.types'

export const STAT_KEYS = [
  'strength',
  'speed',
  'endurance',
  'intelligence',
  'combat',
  'quirk',
  'quirkControl',
] as const satisfies readonly (keyof CharacterStats)[]

export const MIN_STAT_VALUE = 0
export const MAX_STAT_VALUE = 100

export function isValidStat(value: unknown): boolean {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= MIN_STAT_VALUE &&
    value <= MAX_STAT_VALUE
  )
}

export function isValidCharacterStats(
  value: unknown,
): value is CharacterStats {
  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value)
  ) {
    return false
  }

  const stats = value as Record<string, unknown>

  const keys = Object.keys(stats)

  if (keys.length !== STAT_KEYS.length) {
    return false
  }

  return STAT_KEYS.every(
    (key) =>
      Object.prototype.hasOwnProperty.call(stats, key) &&
      isValidStat(stats[key]),
  )
}

export function validateCharacterStats(
  stats: unknown,
): CharacterStats {
  if (!isValidCharacterStats(stats)) {
    throw new Error('Invalid character statistics')
  }

  return stats
}
