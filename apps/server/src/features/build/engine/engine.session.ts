
import {
  BUILD_ATTRIBUTE_KEYS,
  type CreateCpuMatchRequest,
  type CreateCpuMatchResponse,
  type PublicMatchSnapshot,
  type PublicMatchAction,
} from '@multinao/shared'

import {
  STANDARD_ENGINE_SETTINGS,
} from './engine.constants'

import {
  createMatchState,
} from './engine.state'

import {
  startMatch,
} from './engine.rounds'

import {
  applyEngineAction,
} from './engine.actions'

import {
  getFreeAttributes,
  tickEngine,
} from './engine.timeout'

import {
  createPublicSnapshot,
} from './engine.snapshot'

import {
  pickRandomItem,
} from '../random/random.utils'

import type {
  EngineState,
} from './engine.types'

export interface BuildSession {
  token: string
  playerId: string
  state: EngineState
}

export function isCreateCpuMatchRequest(
  value: unknown,
): value is CreateCpuMatchRequest {
  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value)
  ) {
    return false
  }

  const input = value as Record<string, unknown>

  return (
    typeof input.username === 'string' &&
    input.username.trim().length > 0 &&
    input.username.trim().length <= 24 &&
    (
      input.difficulty === 'easy' ||
      input.difficulty === 'normal' ||
      input.difficulty === 'hard'
    )
  )
}

export function isPublicMatchAction(
  value: unknown,
): value is PublicMatchAction {
  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value)
  ) {
    return false
  }

  const action = value as Record<string, unknown>

  if (
    typeof action.roundNumber !== 'number' ||
    !Number.isInteger(action.roundNumber) ||
    action.roundNumber < 1 ||
    action.roundNumber > 7 ||
    typeof action.characterId !== 'string' ||
    !action.characterId.trim()
  ) {
    return false
  }

  if (action.type === 'reroll') {
    return true
  }

  return (
    action.type === 'assign-character' &&
    BUILD_ATTRIBUTE_KEYS.some(
      (key) => key === action.attribute,
    )
  )
}

// CPU provisional para comprobar la conexión.
// Las tres dificultades reales llegarán en v0.5.0.

function processBotActions(
  state: EngineState,
  now: number,
): EngineState {
  if (
    state.status !== 'playing' ||
    !state.round
  ) {
    return state
  }

  const roundNumber = state.round.number

  let next = state

  const bots = state.players.filter(
    (player) =>
      player.type === 'bot' &&
      !player.roundCompleted,
  )

  for (const bot of bots) {
    if (
      next.status !== 'playing' ||
      next.round?.number !== roundNumber
    ) {
      break
    }

    const attribute = pickRandomItem(
      getFreeAttributes(bot),
    )

    if (!attribute) continue

    const result = applyEngineAction(
      next,
      {
        type: 'assign-character',
        playerId: bot.id,
        attribute,
      },
      now,
    )

    if (result.success) {
      next = result.state
    }
  }

  return next
}

export function createCpuSession(
  input: CreateCpuMatchRequest,
  now = Date.now(),
): BuildSession {
  if (!isCreateCpuMatchRequest(input)) {
    throw new Error('INVALID_REQUEST')
  }

  const playerId = crypto.randomUUID()

  const waiting = createMatchState({
    id: crypto.randomUUID(),

    settings: {
      ...STANDARD_ENGINE_SETTINGS,
    },

    players: [
      {
        id: playerId,
        username: input.username,
        type: 'human',
      },
      {
        id: crypto.randomUUID(),
        username: 'CPU',
        type: 'bot',
        difficulty: input.difficulty,
      },
    ],

    now,
  })

  return {
    token: crypto.randomUUID(),
    playerId,
    state: processBotActions(
      startMatch(waiting, now),
      now,
    ),
  }
}

export function refreshSession(
  session: BuildSession,
  now = Date.now(),
): PublicMatchSnapshot {
  session.state = processBotActions(
    tickEngine(session.state, now),
    now,
  )

  return createPublicSnapshot(
    session.state,
    session.playerId,
    now,
  )
}

export function executeSessionAction(
  session: BuildSession,
  action: PublicMatchAction,
  now = Date.now(),
): PublicMatchSnapshot {
  if (!isPublicMatchAction(action)) {
    throw new Error('INVALID_ACTION')
  }

  refreshSession(session, now)

  const state = session.state

  const player = state.players.find(
    (item) => item.id === session.playerId,
  )

  if (
    state.round?.number !== action.roundNumber
  ) {
    throw new Error('STALE_ROUND')
  }

  if (
    player?.currentCharacterId !==
    action.characterId
  ) {
    throw new Error('STALE_CHARACTER')
  }

  const engineAction =
    action.type === 'reroll'
      ? {
          type: 'reroll' as const,
          playerId: session.playerId,
        }
      : {
          type: 'assign-character' as const,
          playerId: session.playerId,
          attribute: action.attribute,
        }

  const result = applyEngineAction(
    state,
    engineAction,
    now,
  )

  if (!result.success) {
    throw new Error(result.error)
  }

  session.state = processBotActions(
    result.state,
    now,
  )

  return createPublicSnapshot(
    session.state,
    session.playerId,
    now,
  )
}

export function createSessionResponse(
  session: BuildSession,
  now = Date.now(),
): CreateCpuMatchResponse {
  return {
    playerId: session.playerId,
    sessionToken: session.token,
    match: refreshSession(session, now),
  }
}
