
import {
  MHA_CHARACTERS,
} from '../characters/data'

import type {
  BuildAssignments,
  BuildCharacter,
} from './build.types'

export const PREVIEW_CHARACTERS:
  readonly BuildCharacter[] = MHA_CHARACTERS

export function getAvailableCharacters(
  assignments: BuildAssignments,
  excludedId?: string,
): BuildCharacter[] {
  const usedIds = new Set(
    Object.values(assignments)
      .filter(
        (character): character is BuildCharacter =>
          character !== undefined,
      )
      .map((character) => character.id),
  )

  return PREVIEW_CHARACTERS.filter(
    (character) =>
      !usedIds.has(character.id) &&
      character.id !== excludedId,
  )
}

export function getPreviewCharacter(
  assignments: BuildAssignments,
  excludedId?: string,
): BuildCharacter | null {
  const available = getAvailableCharacters(
    assignments,
    excludedId,
  )

  if (available.length === 0) {
    return null
  }

  const index = Math.floor(
    Math.random() * available.length,
  )

  return available[index]
}
