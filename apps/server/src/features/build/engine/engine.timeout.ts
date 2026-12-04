
import type {
  EngineState,
  EnginePlayer,
} from './engine.types'

import {
  ENGINE_ATTRIBUTES,
} from './engine.constants'

import {
  assignPlayerCharacter,
} from './engine.actions'

import {
  advanceRound,
  isRoundComplete,
  isRoundExpired,
} from './engine.rounds'

import {
  pickRandomItem,
  secureRandomInteger,
  type RandomIntegerGenerator,
} from '../random/random.utils'

import type {
  BuildAttributeKey,
} from '@multinao/shared'

export function getFreeAttributes(
  player: EnginePlayer,
): BuildAttributeKey[] {
  return ENGINE_ATTRIBUTES.filter(
    (attribute) =>
      player.assignments[attribute] === undefined,
  )
}

export function autoAssignPlayer(
  player: EnginePlayer,
  random: RandomIntegerGenerator =
    secureRandomInteger,
): EnginePlayer {
  if (player.roundCompleted) {
    return player
  }

  if (!player.currentCharacterId) {
    throw new Error('NO_CHARACTER_AVAILABLE')
  }

  const freeAttributes =
    getFreeAttributes(player)

  const attribute = pickRandomItem(
    freeAttributes,
    random,
  )

  if (!attribute) {
    throw new Error('NO_FREE_ATTRIBUTES')
  }

  return assignPlayerCharacter(
    player,
    attribute,
  )
}

export function processExpiredRound(
  state: EngineState,
  now: number = Date.now(),
  random: RandomIntegerGenerator =
    secureRandomInteger,
): EngineState {
  if (
    state.status !== 'playing' ||
    !state.round
  ) {
    return state
  }

  if (
    !Number.isSafeInteger(now) ||
    now < state.round.startedAt
  ) {
    throw new Error('INVALID_TIMESTAMP')
  }

  if (!isRoundExpired(state, now)) {
    return state
  }

  const completedState: EngineState = {
    ...state,

    players: state.players.map(
      (player) =>
        autoAssignPlayer(player, random),
    ),
  }

  if (!isRoundComplete(completedState)) {
    throw new Error('ROUND_NOT_COMPLETED')
  }

  return advanceRound(
    completedState,
    now,
    random,
  )
}

export function tickEngine(
  state: EngineState,
  now: number = Date.now(),
  random: RandomIntegerGenerator =
    secureRandomInteger,
): EngineState {
  return processExpiredRound(
    state,
    now,
    random,
  )
}
