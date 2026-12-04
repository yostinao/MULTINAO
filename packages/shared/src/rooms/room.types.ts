
import type {
  PublicMatchFormat,
  PublicBotDifficulty,
} from '../build/build-api.types'

export const ROOM_CODE_LENGTH = 6

export const ROOM_CODE_CHARACTERS =
  'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export const ROOM_CAPACITY: Readonly<
  Record<PublicMatchFormat, number>
> = Object.freeze({
  '1v1': 2,
  ffa3: 3,
  ffa4: 4,
  '2v2': 4,
})

export type RoomStatus =
  | 'waiting'
  | 'starting'
  | 'playing'
  | 'finished'
  | 'closed'

export type RoomRules =
  | 'standard'
  | 'custom'

export type RoomTeam =
  | 'A'
  | 'B'

export type RoomParticipantType =
  | 'human'
  | 'bot'

export interface OnlineRoomSettings {
  universeId: string
  gameId: 'build'
  format: PublicMatchFormat
  rules: RoomRules
  rounds: number
  roundTime: number
  rerolls: number
}

export interface RoomParticipant {
  id: string
  username: string
  type: RoomParticipantType
  ready: boolean
  connected: boolean
  team?: RoomTeam
  difficulty?: PublicBotDifficulty
  joinedAt: number
}

export interface PublicRoom {
  code: string
  status: RoomStatus
  hostId: string

  settings: OnlineRoomSettings
  participants: RoomParticipant[]

  matchId: string | null

  createdAt: number
  updatedAt: number

  revision: number
}

export interface CreateRoomRequest {
  username: string
  settings: OnlineRoomSettings
}

export interface JoinRoomRequest {
  code: string
  username: string
}

export interface RoomSessionResponse {
  playerId: string
  sessionToken: string
  room: PublicRoom
}

export const DEFAULT_ONLINE_ROOM_SETTINGS:
  Readonly<OnlineRoomSettings> = Object.freeze({
    universeId: 'my-hero-academia',
    gameId: 'build',
    format: '1v1',
    rules: 'standard',
    rounds: 7,
    roundTime: 30,
    rerolls: 2,
  })

/** No credentials or raw character statistics are sent in snapshots. */
export interface OnlineRoomSnapshot {
  room: PublicRoom
  match: import('../build/build-api.types').PublicMatchSnapshot | null
  serverTime: number
}
export type RoomCommand =
  | { type: 'ready'; ready: boolean }
  | { type: 'add-bot'; difficulty: PublicBotDifficulty }
  | { type: 'remove-bot'; playerId: string }
  | { type: 'difficulty'; playerId: string; difficulty: PublicBotDifficulty }
  | { type: 'team'; playerId: string; team: RoomTeam }
  | { type: 'settings'; settings: OnlineRoomSettings }
  | { type: 'kick'; playerId: string }
  | { type: 'start' }
  | { type: 'return' }
  | { type: 'rematch' }
  | { type: 'leave' }
  | { type: 'close' }
  | { type: 'action'; matchId: string; action: import('../build/build-api.types').PublicMatchAction }
export type RoomServerMessage =
  | { type: 'snapshot'; snapshot: OnlineRoomSnapshot }
  | { type: 'removed' }
