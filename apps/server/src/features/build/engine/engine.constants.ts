
import {
  BUILD_ATTRIBUTE_KEYS,
} from '@multinao/shared'

import type {
  EngineSettings,
  MatchFormat,
} from './engine.types'

export const ENGINE_ATTRIBUTES =
  BUILD_ATTRIBUTE_KEYS

export const ENGINE_ROUNDS =
  ENGINE_ATTRIBUTES.length

export const STANDARD_ROUND_TIME = 30

export const STANDARD_REROLLS = 2

export const DISCONNECTION_GRACE_SECONDS = 15

export const MIN_CUSTOM_ROUND_TIME = 15

export const MAX_CUSTOM_ROUND_TIME = 60

export const MIN_CUSTOM_REROLLS = 0

export const MAX_CUSTOM_REROLLS = 5

export const MATCH_CAPACITY: Readonly<
  Record<MatchFormat, number>
> = Object.freeze({
  '1v1': 2,
  ffa3: 3,
  ffa4: 4,
  '2v2': 4,
})

export const STANDARD_ENGINE_SETTINGS:
  Readonly<EngineSettings> = Object.freeze({
    universeId: 'my-hero-academia',
    format: '1v1',
    mode: 'cpu',
    rules: 'standard',
    rounds: ENGINE_ROUNDS,
    roundTime: STANDARD_ROUND_TIME,
    rerolls: STANDARD_REROLLS,
  })
