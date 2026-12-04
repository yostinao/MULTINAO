
import type {
  BotDifficulty,
} from '../engine/engine.types'

import {
  secureRandomInteger,
  type RandomIntegerGenerator,
} from '../random/random.utils'

export const BOT_REACTION_TIMES = {
  easy: { min: 2000, max: 5000 },
  normal: { min: 1500, max: 3500 },
  hard: { min: 1000, max: 2500 },
} as const

export function getBotReactionTime(
  difficulty: BotDifficulty,
  random: RandomIntegerGenerator =
    secureRandomInteger,
): number {
  const { min, max } =
    BOT_REACTION_TIMES[difficulty]

  return min + random(max - min + 1)
}
