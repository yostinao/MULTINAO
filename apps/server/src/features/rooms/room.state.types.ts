
import type {
  PublicRoom,
  RoomParticipant,
} from '@multinao/shared'

import type {
  EngineState,
} from '../build/engine/engine.types'

export interface RoomParticipantSession {
  playerId: string
  token: string
  createdAt: number
  lastSeenAt: number
  disconnectedAt: number | null
}

export interface InternalRoomState
  extends PublicRoom {
  sessions: RoomParticipantSession[]
  match: EngineState | null
  botTurns?: Record<string, { round: number; at: number }>
  reclaimRounds?: Record<string, number>
  takeoverIds?: string[]
}

export interface CreateRoomParticipantInput {
  id: string
  username: string
  now: number
}

export function toPublicRoom(
  state: InternalRoomState,
): PublicRoom {
  return {
    code: state.code,
    status: state.status,
    hostId: state.hostId,

    settings: {
      universeId: state.settings.universeId,
      gameId: state.settings.gameId,
      format: state.settings.format,
      rules: state.settings.rules,
      rounds: state.settings.rounds,
      roundTime: state.settings.roundTime,
      rerolls: state.settings.rerolls,
    },

    participants: state.participants.map(
      (participant): RoomParticipant => ({
        id: participant.id,
        username: participant.username,
        type: participant.type,
        ready: participant.ready,
        connected: participant.connected,
        team: participant.team,
        difficulty: participant.difficulty,
        joinedAt: participant.joinedAt,
      }),
    ),

    matchId: state.matchId,

    createdAt: state.createdAt,
    updatedAt: state.updatedAt,

    revision: state.revision,
  }
}
