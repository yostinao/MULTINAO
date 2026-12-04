
import {
  ENGINE_ATTRIBUTES,
} from '../engine/engine.constants'

import type {
  EngineState,
  EnginePlayer,
  EngineAction,
  EngineErrorCode,
} from '../engine/engine.types'

import {
  getUsedCharacterIds,
  getUniverseCharacterPool,
} from '../random/character-pool'

export type ActionValidationResult =
  | {
      valid: true
      player: EnginePlayer
    }
  | {
      valid: false
      error: EngineErrorCode
    }

export function isEngineAction(
  value: unknown,
): value is EngineAction {
  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value)
  ) {
    return false
  }

  const action = value as Record<string, unknown>

  if (
    typeof action.playerId !== 'string' ||
    !action.playerId.trim()
  ) {
    return false
  }

  if (action.type === 'reroll') {
    return true
  }

  if (action.type === 'assign-character') {
    return (
      typeof action.attribute === 'string' &&
      ENGINE_ATTRIBUTES.some(
        (attribute) => attribute === action.attribute,
      )
    )
  }

  return false
}

export function validateEngineAction(
  state: EngineState,
  action: EngineAction,
  now: number = Date.now(),
): ActionValidationResult {
  if (
    state.status !== 'playing' ||
    !state.round
  ) {
    return {
      valid: false,
      error: 'MATCH_NOT_PLAYING',
    }
  }

  if (
    !Number.isSafeInteger(now) ||
    now < state.round.startedAt
  ) {
    throw new Error('INVALID_TIMESTAMP')
  }

  if (now >= state.round.endsAt) {
    return {
      valid: false,
      error: 'ROUND_EXPIRED',
    }
  }

  const player = state.players.find(
    (item) => item.id === action.playerId,
  )

  if (!player) {
    return {
      valid: false,
      error: 'PLAYER_NOT_FOUND',
    }
  }

  if (player.roundCompleted) {
    return {
      valid: false,
      error: 'ROUND_ALREADY_COMPLETED',
    }
  }

  if (
    !player.currentCharacterId ||
    !getUniverseCharacterPool(
      state.settings.universeId,
    ).includes(player.currentCharacterId)
  ) {
    return {
      valid: false,
      error: 'NO_CHARACTER_AVAILABLE',
    }
  }

  if (
    getUsedCharacterIds(
      player.assignments,
    ).has(player.currentCharacterId)
  ) {
    return {
      valid: false,
      error: 'CHARACTER_ALREADY_USED',
    }
  }

  if (action.type === 'assign-character') {
    if (
      !ENGINE_ATTRIBUTES.includes(
        action.attribute,
      )
    ) {
      return {
        valid: false,
        error: 'INVALID_ATTRIBUTE',
      }
    }

    if (
      player.assignments[action.attribute] !==
      undefined
    ) {
      return {
        valid: false,
        error: 'ATTRIBUTE_ALREADY_ASSIGNED',
      }
    }
  }

  if (
    action.type === 'reroll' &&
    player.remainingRerolls <= 0
  ) {
    return {
      valid: false,
      error: 'NO_REROLLS_AVAILABLE',
    }
  }

  return {
    valid: true,
    player,
  }
}
