
import type {
  PublicMatchSnapshot,
} from '@multinao/shared'

import type {
  EngineState,
} from './engine.types'

import {
  scoreBuildMatch,
  createPublicMatchResult,
} from '../scoring/build.scoring'

export function createPublicSnapshot(
  state: EngineState,
  viewerId: string,
  now = Date.now(),
): PublicMatchSnapshot {
  const viewer = state.players.find(
    (player) => player.id === viewerId,
  )

  if (!viewer) {
    throw new Error('PLAYER_NOT_FOUND')
  }

  const finished =
    state.status === 'finished'

  const scoring = finished
    ? scoreBuildMatch(state)
    : null

  const result = scoring
    ? createPublicMatchResult(scoring)
    : null

  const outcome = scoring
    ? scoring.winnerIds.includes(viewerId)
      ? scoring.isDraw
        ? 'draw'
        : 'victory'
      : 'defeat'
    : null

  return {
    id: state.id,
    status: state.status,

    settings: {
      universeId: state.settings.universeId,
      format: state.settings.format,
      mode: state.settings.mode,
      rules: state.settings.rules,
      rounds: state.settings.rounds,
      roundTime: state.settings.roundTime,
      rerolls: state.settings.rerolls,
    },

    players: state.players.map((player) => ({
      id: player.id,
      username: player.username,
      type: player.type,
      team: player.team,
      difficulty: player.difficulty,

      assignments: {
        ...player.assignments,
      },

      currentCharacterId:
        player.id === viewerId
          ? player.currentCharacterId
          : null,

      remainingRerolls:
        player.remainingRerolls,

      roundCompleted:
        player.roundCompleted,

      connected: player.connected,
      abandoned: player.abandoned,
    })),

    round: state.round
      ? {
          number: state.round.number,
          startedAt: state.round.startedAt,
          endsAt: state.round.endsAt,
        }
      : null,

    serverTime: now,
    duration: scoring?.duration,
    result,
    outcome,
  }
}
