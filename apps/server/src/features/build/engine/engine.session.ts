import { isValidEngineSettings } from '../validation/settings.validation'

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
  tickEngine,
} from './engine.timeout'

import {
  createPublicSnapshot,
} from './engine.snapshot'

import {
  decideBotAction,
} from '../ai/bot.strategy'

import {
  getBotReactionTime,
} from '../ai/bot.timing'

import type {
  EngineState,
} from './engine.types'

export interface BuildSession {
  token: string
  playerId: string
  state: EngineState
  instantBots: boolean
  botReadyAt: number | null
  botRoundNumber: number | null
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

  if (input.settings !== undefined) {
    if (!input.settings || typeof input.settings !== 'object' || Array.isArray(input.settings)) return false
    const settings = input.settings as NonNullable<CreateCpuMatchRequest['settings']>
    if (!isValidEngineSettings({ ...STANDARD_ENGINE_SETTINGS, rules: settings.rules, roundTime: settings.roundTime, rerolls: settings.rerolls })) return false
  }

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

  const botIds = state.players
    .filter(
      (player) =>
        player.type === 'bot' &&
        !player.roundCompleted,
    )
    .map((player) => player.id)

  for (const botId of botIds) {
    const maximumActions =
      state.settings.rerolls + 1

    for (
      let attempt = 0;
      attempt < maximumActions;
      attempt++
    ) {
      if (
        next.status !== 'playing' ||
        next.round?.number !== roundNumber
      ) {
        return next
      }

      const bot = next.players.find(
        (player) => player.id === botId,
      )

      if (!bot || bot.roundCompleted) {
        break
      }

      const decision =
        decideBotAction(next, bot)

      if (!decision) {
        break
      }

      const action =
        decision.type === 'reroll'
          ? {
              type: 'reroll' as const,
              playerId: bot.id,
            }
          : {
              type: 'assign-character' as const,
              playerId: bot.id,
              attribute: decision.attribute,
            }

      const result = applyEngineAction(
        next,
        action,
        now,
      )

      if (!result.success) {
        break
      }

      next = result.state

      if (decision.type === 'assign-character') {
        break
      }
    }
  }

  return next
}

function updateSessionBots(
  session: BuildSession,
  now: number,
): void {
  const state = session.state

  if (
    state.status !== 'playing' ||
    !state.round
  ) {
    session.botReadyAt = null
    session.botRoundNumber = null
    return
  }

  if (session.instantBots) {
    session.state =
      processBotActions(state, now)

    return
  }

  const pendingBots = state.players.filter(
    (player) =>
      player.type === 'bot' &&
      !player.roundCompleted,
  )

  if (pendingBots.length === 0) {
    session.botReadyAt = null
    return
  }

  if (
    session.botRoundNumber !==
    state.round.number ||
    session.botReadyAt === null
  ) {
    session.botRoundNumber =
      state.round.number

    const delay = Math.max(
      ...pendingBots.map((bot) =>
        getBotReactionTime(
          bot.difficulty ?? 'normal',
        ),
      ),
    )

    session.botReadyAt = Math.min(
      state.round.startedAt + delay,
      state.round.endsAt - 1,
    )
  }

  if (now < session.botReadyAt) {
    return
  }

  session.state =
    processBotActions(state, now)

  session.botReadyAt = null

  if (
    session.state.round?.number !==
    state.round.number
  ) {
    updateSessionBots(session, now)
  }
}

export function createCpuSession(
  input: CreateCpuMatchRequest,
  now = Date.now(),
  instantBots = true,
): BuildSession {
  if (!isCreateCpuMatchRequest(input)) {
    throw new Error('INVALID_REQUEST')
  }

  const playerId = crypto.randomUUID()

  const waiting = createMatchState({
    id: crypto.randomUUID(),

    settings: {
      ...STANDARD_ENGINE_SETTINGS,
      ...(input.settings ? { rules: input.settings.rules, roundTime: input.settings.roundTime, rerolls: input.settings.rerolls } : {}),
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

  const session: BuildSession = {
    token: crypto.randomUUID(),
    playerId,
    state: startMatch(waiting, now),
    instantBots,
    botReadyAt: null,
    botRoundNumber: null,
  }

  updateSessionBots(session, now)

  return session
}

export function refreshSession(
  session: BuildSession,
  now = Date.now(),
): PublicMatchSnapshot {
  session.state = tickEngine(
    session.state,
    now,
  )

  updateSessionBots(session, now)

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

  session.state = result.state

  updateSessionBots(session, now)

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
