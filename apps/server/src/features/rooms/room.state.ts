
import type {
  CreateRoomRequest,
  RoomParticipant,
  RoomSessionResponse,
} from '@multinao/shared'

import {
  type InternalRoomState,
  toPublicRoom,
} from './room.state.types'

import {
  isCreateRoomRequest,
} from './room.validation'

import {
  isValidRoomCode,
} from './room.code'

export function createRoomState(
  code: string,
  input: CreateRoomRequest,
  now = Date.now(),
): InternalRoomState {
  if (!isValidRoomCode(code)) {
    throw new Error('INVALID_ROOM_CODE')
  }

  if (!isCreateRoomRequest(input)) {
    throw new Error('INVALID_REQUEST')
  }

  const hostId = crypto.randomUUID()
  const token = crypto.randomUUID()

  const host: RoomParticipant = {
    id: hostId,
    username: input.username.trim(),
    type: 'human',
    ready: false,
    connected: true,
    joinedAt: now,

    ...(input.settings.format === '2v2'
      ? { team: 'A' as const }
      : {}),
  }

  return {
    code,
    status: 'waiting',
    hostId,

    settings: {
      universeId: input.settings.universeId,
      gameId: input.settings.gameId,
      format: input.settings.format,
      rules: input.settings.rules,
      rounds: input.settings.rounds,
      roundTime: input.settings.roundTime,
      rerolls: input.settings.rerolls,
    },

    participants: [host],

    sessions: [
      {
        playerId: hostId,
        token,
        createdAt: now,
        lastSeenAt: now,
        disconnectedAt: null,
      },
    ],

    matchId: null,
    match: null,

    createdAt: now,
    updatedAt: now,

    revision: 1,
  }
}

export function createRoomSessionResponse(
  state: InternalRoomState,
  playerId: string,
): RoomSessionResponse {
  const session = state.sessions.find(
    (item) => item.playerId === playerId,
  )

  if (!session) {
    throw new Error('SESSION_NOT_FOUND')
  }

  return {
    playerId,
    sessionToken: session.token,
    room: toPublicRoom(state),
  }
}
