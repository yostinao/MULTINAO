
export type GameMode = 'cpu' | 'online'
export type GameRules = 'standard' | 'custom'
export type Difficulty = 'easy' | 'normal' | 'hard'
export type GameFormat = '1v1' | 'ffa3' | 'ffa4' | '2v2'
export type PlayerType = 'human' | 'bot'
export type Team = 'A' | 'B'

export interface RoomPlayer {
  id: string
  name: string
  type: PlayerType
  isHost: boolean
  ready: boolean
  difficulty?: Difficulty
  team?: Team
}

export interface RoomSettings {
  mode: GameMode
  rules: GameRules
  format: GameFormat
  difficulty: Difficulty
  rounds: number
  roundTime: number
  rerolls: number
}

export const STANDARD_RULES = {
  rounds: 7,
  roundTime: 30,
  rerolls: 2,
} as const

export const DEFAULT_ROOM_SETTINGS: RoomSettings = {
  mode: 'cpu',
  rules: 'standard',
  format: '1v1',
  difficulty: 'normal',
  ...STANDARD_RULES,
}

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: 'Fácil',
  normal: 'Normal',
  hard: 'Difícil',
}

export const FORMAT_LABELS: Record<GameFormat, string> = {
  '1v1': '1 vs 1',
  ffa3: 'Todos contra todos (3)',
  ffa4: 'Todos contra todos (4)',
  '2v2': '2 vs 2',
}
