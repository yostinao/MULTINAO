
import {
  DEFAULT_ROOM_SETTINGS,
  DIFFICULTY_LABELS,
  type Difficulty,
  type GameFormat,
  type RoomPlayer,
  type RoomSettings,
} from './room.types'

export function getRoomCapacity(format: GameFormat): number {
  switch (format) {
    case '1v1':
      return 2
    case 'ffa3':
      return 3
    case 'ffa4':
    case '2v2':
      return 4
  }
}

export function createPreviewRoomCode(): string {
  const characters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const values = crypto.getRandomValues(new Uint32Array(6))

  return Array.from(
    values,
    (value) => characters[value % characters.length],
  ).join('')
}

export function createBot(
  difficulty: Difficulty = 'normal',
): RoomPlayer {
  return {
    id: `preview-bot-${Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')}`,
    name: `CPU ${DIFFICULTY_LABELS[difficulty]}`,
    type: 'bot',
    isHost: false,
    ready: true,
    difficulty,
  }
}

export function readRoomSettings(
  params: URLSearchParams,
): RoomSettings {
  const mode = params.get('mode') === 'cpu' ? 'cpu' : 'online'
  const rules = params.get('rules') === 'custom'
    ? 'custom'
    : 'standard'

  const requestedFormat = params.get('format')
  const requestedDifficulty = params.get('difficulty')

  const formats: GameFormat[] = [
    '1v1', 'ffa3', 'ffa4', '2v2',
  ]

  const difficulties: Difficulty[] = [
    'easy', 'normal', 'hard',
  ]

  const format = formats.includes(requestedFormat as GameFormat)
    ? requestedFormat as GameFormat
    : '1v1'

  const difficulty = difficulties.includes(
    requestedDifficulty as Difficulty,
  )
    ? requestedDifficulty as Difficulty
    : 'normal'

  return {
    ...DEFAULT_ROOM_SETTINGS,
    mode,
    rules,
    format: mode === 'cpu' ? '1v1' : format,
    difficulty,
  }
}
