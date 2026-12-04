
import {
  ROOM_CODE_LENGTH,
  ROOM_CODE_CHARACTERS,
} from '@multinao/shared'

import {
  secureRandomInteger,
  type RandomIntegerGenerator,
} from '../build/random/random.utils'

export function generateRoomCode(
  random: RandomIntegerGenerator =
    secureRandomInteger,
): string {
  return Array.from(
    { length: ROOM_CODE_LENGTH },
    () =>
      ROOM_CODE_CHARACTERS[
        random(ROOM_CODE_CHARACTERS.length)
      ],
  ).join('')
}

export function normalizeRoomCode(
  code: string,
): string {
  return code.trim().toUpperCase()
}

export function isValidRoomCode(
  value: unknown,
): value is string {
  if (typeof value !== 'string') {
    return false
  }

  return (
    value.length === ROOM_CODE_LENGTH &&
    [...value].every(
      (character) =>
        ROOM_CODE_CHARACTERS.includes(character),
    )
  )
}
