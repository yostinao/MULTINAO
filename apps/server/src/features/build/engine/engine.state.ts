
import {
  MATCH_CAPACITY,
} from './engine.constants'

import type {
  EngineSettings,
  EngineState,
  EnginePlayer,
  PlayerType,
  BotDifficulty,
  ParticipantCategory,
  Team,
} from './engine.types'

import {
  isValidEngineSettings,
} from '../validation/settings.validation'

export interface CreatePlayerInput {
  id: string
  username: string
  type: PlayerType
  team?: Team
  difficulty?: BotDifficulty
}

export interface CreateMatchInput {
  id: string
  settings: EngineSettings
  players: CreatePlayerInput[]
  now?: number
}

export function isValidPlayerInput(
  player: CreatePlayerInput,
): boolean {
  if (
    !player.id.trim() ||
    !player.username.trim()
  ) {
    return false
  }

  if (
    player.type !== 'human' &&
    player.type !== 'bot'
  ) {
    return false
  }

  if (
    player.team !== undefined &&
    player.team !== 'A' &&
    player.team !== 'B'
  ) {
    return false
  }

  if (player.type === 'bot') {
    return (
      player.difficulty === 'easy' ||
      player.difficulty === 'normal' ||
      player.difficulty === 'hard'
    )
  }

  return player.difficulty === undefined
}

export function validateParticipants(
  players: CreatePlayerInput[],
  settings: EngineSettings,
): boolean {
  if (
    players.length !==
    MATCH_CAPACITY[settings.format]
  ) {
    return false
  }

  if (!players.every(isValidPlayerInput)) {
    return false
  }

  const ids = players.map(
    (player) => player.id,
  )

  if (new Set(ids).size !== ids.length) {
    return false
  }

  const humans = players.filter(
    (player) => player.type === 'human',
  )

  const bots = players.filter(
    (player) => player.type === 'bot',
  )

  if (settings.mode === 'cpu') {
    if (
      humans.length !== 1 ||
      bots.length !== 1
    ) {
      return false
    }
  } else if (humans.length < 2) {
    return false
  }

  if (settings.format === '2v2') {
    const teamA = players.filter(
      (player) => player.team === 'A',
    )

    const teamB = players.filter(
      (player) => player.team === 'B',
    )

    return (
      teamA.length === 2 &&
      teamB.length === 2
    )
  }

  return players.every(
    (player) => player.team === undefined,
  )
}

export function createEnginePlayer(
  input: CreatePlayerInput,
  settings: EngineSettings,
): EnginePlayer {
  return {
    id: input.id,
    username: input.username.trim(),
    type: input.type,

    ...(input.team
      ? { team: input.team }
      : {}),

    ...(input.type === 'bot'
      ? { difficulty: input.difficulty }
      : {}),

    assignments: {},
    currentCharacterId: null,

    remainingRerolls: settings.rerolls,

    roundCompleted: false,
    connected: true,
    abandoned: false,
  }
}

export function createMatchState(
  input: CreateMatchInput,
): EngineState {
  if (!isValidEngineSettings(input.settings)) {
    throw new Error('INVALID_SETTINGS')
  }

  if (
    !validateParticipants(
      input.players,
      input.settings,
    )
  ) {
    throw new Error('INVALID_PLAYERS')
  }

  if (!input.id.trim()) {
    throw new Error('INVALID_MATCH_ID')
  }

  const now = input.now ?? Date.now()

  if (!Number.isSafeInteger(now) || now < 0) {
    throw new Error('INVALID_TIMESTAMP')
  }

  return {
    id: input.id,

    status: 'waiting',

    settings: {
      ...input.settings,
    },

    players: input.players.map(
      (player) =>
        createEnginePlayer(
          player,
          input.settings,
        ),
    ),

    round: null,

    createdAt: now,
    startedAt: null,
    finishedAt: null,
  }
}

export function getEnginePlayer(
  state: EngineState,
  playerId: string,
): EnginePlayer | undefined {
  return state.players.find(
    (player) => player.id === playerId,
  )
}

export function getParticipantCategory(
  state: EngineState,
): ParticipantCategory {
  if (state.settings.mode === 'cpu') {
    return 'cpu'
  }

  const hasBots = state.players.some(
    (player) => player.type === 'bot',
  )

  return hasBots ? 'mixed' : 'human'
}
