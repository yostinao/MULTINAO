
import type {
  EngineState,
  EnginePlayer,
  EngineAction,
  EngineActionResult,
  AssignCharacterAction,
  RerollAction,
} from './engine.types'

import {
  advanceRound,
  isRoundComplete,
} from './engine.rounds'

import {
  validateEngineAction,
} from '../validation/actions.validation'

import {
  drawCharacter,
} from '../random/character-pool'

import {
  secureRandomInteger,
  type RandomIntegerGenerator,
} from '../random/random.utils'

import type {
  BuildAttributeKey,
} from '@multinao/shared'

export function replaceEnginePlayer(
  state: EngineState,
  updatedPlayer: EnginePlayer,
): EngineState {
  return {
    ...state,

    players: state.players.map(
      (player) =>
        player.id === updatedPlayer.id
          ? updatedPlayer
          : player,
    ),
  }
}

export function assignPlayerCharacter(
  player: EnginePlayer,
  attribute: BuildAttributeKey,
): EnginePlayer {
  if (!player.currentCharacterId) {
    throw new Error('NO_CHARACTER_AVAILABLE')
  }

  return {
    ...player,

    assignments: {
      ...player.assignments,
      [attribute]: player.currentCharacterId,
    },

    currentCharacterId: null,
    roundCompleted: true,
  }
}

export function assignCharacter(
  state: EngineState,
  action: AssignCharacterAction,
  now: number = Date.now(),
  random: RandomIntegerGenerator =
    secureRandomInteger,
): EngineActionResult {
  const validation = validateEngineAction(
    state,
    action,
    now,
  )

  if (!validation.valid) {
    return {
      success: false,
      error: validation.error,
    }
  }

  const updatedPlayer =
    assignPlayerCharacter(
      validation.player,
      action.attribute,
    )

  let nextState = replaceEnginePlayer(
    state,
    updatedPlayer,
  )

  if (isRoundComplete(nextState)) {
    nextState = advanceRound(
      nextState,
      now,
      random,
    )
  }

  return {
    success: true,
    state: nextState,
  }
}

export function rerollCharacter(
  state: EngineState,
  action: RerollAction,
  now: number = Date.now(),
  random: RandomIntegerGenerator =
    secureRandomInteger,
): EngineActionResult {
  const validation = validateEngineAction(
    state,
    action,
    now,
  )

  if (!validation.valid) {
    return {
      success: false,
      error: validation.error,
    }
  }

  const player = validation.player

  const characterId = drawCharacter(
    state.settings.universeId,
    player.assignments,
    player.currentCharacterId,
    random,
  )

  if (!characterId) {
    return {
      success: false,
      error: 'NO_CHARACTER_AVAILABLE',
    }
  }

  const updatedPlayer: EnginePlayer = {
    ...player,

    currentCharacterId: characterId,

    remainingRerolls:
      player.remainingRerolls - 1,
  }

  return {
    success: true,

    state: replaceEnginePlayer(
      state,
      updatedPlayer,
    ),
  }
}

export function applyEngineAction(
  state: EngineState,
  action: EngineAction,
  now: number = Date.now(),
  random: RandomIntegerGenerator =
    secureRandomInteger,
): EngineActionResult {
  switch (action.type) {
    case 'assign-character':
      return assignCharacter(
        state,
        action,
        now,
        random,
      )

    case 'reroll':
      return rerollCharacter(
        state,
        action,
        now,
        random,
      )

    default:
      throw new Error('INVALID_ACTION')
  }
}
