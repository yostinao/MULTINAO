
import type {
  EngineState,
  EnginePlayer,
  EngineRound,
} from './engine.types'

import {
  ENGINE_ATTRIBUTES,
} from './engine.constants'

import {
  drawCharacter,
} from '../random/character-pool'

import {
  secureRandomInteger,
  type RandomIntegerGenerator,
} from '../random/random.utils'

function validateTimestamp(
  now: number,
  minimum: number,
): void {
  if (
    !Number.isSafeInteger(now) ||
    now < minimum
  ) {
    throw new Error('INVALID_TIMESTAMP')
  }
}

function createRound(
  number: number,
  roundTime: number,
  now: number,
): EngineRound {
  const endsAt = now + roundTime * 1000

  if (!Number.isSafeInteger(endsAt)) {
    throw new Error('INVALID_TIMESTAMP')
  }

  return {
    number,
    startedAt: now,
    endsAt,
  }
}

function preparePlayerForRound(
  player: EnginePlayer,
  universeId: string,
  random: RandomIntegerGenerator,
): EnginePlayer {
  const characterId = drawCharacter(
    universeId,
    player.assignments,
    null,
    random,
  )

  if (!characterId) {
    throw new Error('NO_CHARACTER_AVAILABLE')
  }

  return {
    ...player,
    assignments: { ...player.assignments },
    currentCharacterId: characterId,
    roundCompleted: false,
  }
}

export function startMatch(
  state: EngineState,
  now: number = Date.now(),
  random: RandomIntegerGenerator =
    secureRandomInteger,
): EngineState {
  if (state.status !== 'waiting') {
    throw new Error('MATCH_ALREADY_STARTED')
  }

  validateTimestamp(now, state.createdAt)

  return {
    ...state,

    status: 'playing',
    startedAt: now,

    round: createRound(
      1,
      state.settings.roundTime,
      now,
    ),

    players: state.players.map(
      (player) =>
        preparePlayerForRound(
          player,
          state.settings.universeId,
          random,
        ),
    ),
  }
}

export function isRoundComplete(
  state: EngineState,
): boolean {
  return (
    state.status === 'playing' &&
    state.round !== null &&
    state.players.length > 0 &&
    state.players.every((player) => {
      const assigned = ENGINE_ATTRIBUTES.filter(
        (attribute) =>
          typeof player.assignments[attribute] ===
          'string',
      )

      return (
        player.roundCompleted &&
        assigned.length === state.round!.number
      )
    })
  )
}

export function isLastRound(
  state: EngineState,
): boolean {
  return (
    state.round !== null &&
    state.round.number === state.settings.rounds
  )
}

export function getRoundRemainingTime(
  state: EngineState,
  now: number = Date.now(),
): number {
  if (
    state.status !== 'playing' ||
    !state.round
  ) {
    return 0
  }

  return Math.max(
    0,
    Math.ceil(
      (state.round.endsAt - now) / 1000,
    ),
  )
}

export function isRoundExpired(
  state: EngineState,
  now: number = Date.now(),
): boolean {
  return (
    state.status === 'playing' &&
    state.round !== null &&
    now >= state.round.endsAt
  )
}

export function advanceRound(
  state: EngineState,
  now: number = Date.now(),
  random: RandomIntegerGenerator =
    secureRandomInteger,
): EngineState {
  if (
    state.status !== 'playing' ||
    !state.round
  ) {
    throw new Error('MATCH_NOT_PLAYING')
  }

  validateTimestamp(
    now,
    state.round.startedAt,
  )

  if (!isRoundComplete(state)) {
    throw new Error('ROUND_NOT_COMPLETED')
  }

  if (isLastRound(state)) {
    return {
      ...state,

      status: 'finished',
      finishedAt: now,
      round: null,

      players: state.players.map(
        (player) => ({
          ...player,
          assignments: { ...player.assignments },
          currentCharacterId: null,
        }),
      ),
    }
  }

  return {
    ...state,

    round: createRound(
      state.round.number + 1,
      state.settings.roundTime,
      now,
    ),

    players: state.players.map(
      (player) =>
        preparePlayerForRound(
          player,
          state.settings.universeId,
          random,
        ),
    ),
  }
}
