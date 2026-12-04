import { ROOM_CAPACITY, type JoinRoomRequest, type RoomParticipant, type RoomTeam } from '@multinao/shared'
import type { InternalRoomState } from './room.state.types'
import { isValidRoomCode, normalizeRoomCode } from './room.code'
import { isValidRoomUsername } from './room.validation'

export function isJoinRoomRequest(value: unknown): value is JoinRoomRequest {
  if (!value || typeof value !== 'object') return false
  const input = value as Record<string, unknown>
  return typeof input.code === 'string' && isValidRoomCode(normalizeRoomCode(input.code)) && isValidRoomUsername(input.username)
}
export function availableTeam(state: InternalRoomState): RoomTeam | undefined {
  if (state.settings.format !== '2v2') return undefined
  return state.participants.filter(p => p.team === 'A').length <= state.participants.filter(p => p.team === 'B').length ? 'A' : 'B'
}
export type JoinRoomResult = { success: true; state: InternalRoomState; playerId: string } | { success: false; error: string }
export function joinRoom(state: InternalRoomState, input: JoinRoomRequest, now = Date.now()): JoinRoomResult {
  if (!isJoinRoomRequest(input)) return { success: false, error: 'INVALID_REQUEST' }
  if (normalizeRoomCode(input.code) !== state.code) return { success: false, error: 'ROOM_NOT_FOUND' }
  if (state.status !== 'waiting') return { success: false, error: 'ROOM_NOT_WAITING' }
  if (state.participants.length >= ROOM_CAPACITY[state.settings.format]) return { success: false, error: 'ROOM_FULL' }
  const playerId = crypto.randomUUID()
  const participant: RoomParticipant = { id: playerId, username: input.username.trim(), type: 'human', ready: false, connected: true, joinedAt: now, team: availableTeam(state) }
  return { success: true, playerId, state: { ...state, participants: [...state.participants, participant], sessions: [...state.sessions, { playerId, token: crypto.randomUUID(), createdAt: now, lastSeenAt: now, disconnectedAt: null }], updatedAt: now, revision: state.revision + 1 } }
}
