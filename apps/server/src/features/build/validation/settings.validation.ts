
import {
  ENGINE_ROUNDS,
  MATCH_CAPACITY,
  STANDARD_ROUND_TIME,
  STANDARD_REROLLS,
  MIN_CUSTOM_ROUND_TIME,
  MAX_CUSTOM_ROUND_TIME,
  MIN_CUSTOM_REROLLS,
  MAX_CUSTOM_REROLLS,
} from '../engine/engine.constants'

import type {
  EngineSettings,
} from '../engine/engine.types'

export function isValidEngineSettings(
  settings: EngineSettings,
): boolean {
  if (
    settings.universeId !== 'my-hero-academia'
  ) {
    return false
  }

  if (
    !Object.prototype.hasOwnProperty.call(
      MATCH_CAPACITY,
      settings.format,
    )
  ) {
    return false
  }

  if (
    settings.mode !== 'cpu' &&
    settings.mode !== 'online'
  ) {
    return false
  }

  if (
    settings.rules !== 'standard' &&
    settings.rules !== 'custom'
  ) {
    return false
  }

  if (settings.rounds !== ENGINE_ROUNDS) {
    return false
  }

  if (
    settings.mode === 'cpu' &&
    settings.format !== '1v1'
  ) {
    return false
  }

  if (
    !Number.isInteger(settings.roundTime) ||
    !Number.isInteger(settings.rerolls)
  ) {
    return false
  }

  if (settings.rules === 'standard') {
    return (
      settings.roundTime === STANDARD_ROUND_TIME &&
      settings.rerolls === STANDARD_REROLLS
    )
  }

  return (
    settings.roundTime >= MIN_CUSTOM_ROUND_TIME &&
    settings.roundTime <= MAX_CUSTOM_ROUND_TIME &&
    settings.rerolls >= MIN_CUSTOM_REROLLS &&
    settings.rerolls <= MAX_CUSTOM_REROLLS
  )
}
