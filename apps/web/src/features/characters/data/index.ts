
import type {
  PublicCharacter,
  CharacterCategory,
} from '@multinao/shared'

import { STUDENTS } from './students'
import { PRO_HEROES } from './pro-heroes'
import { VILLAINS } from './villains'
import { INDEPENDENTS } from './independents'
import { OTHERS } from './others'

export const MHA_CHARACTERS: PublicCharacter[] = [
  ...STUDENTS,
  ...PRO_HEROES,
  ...VILLAINS,
  ...INDEPENDENTS,
  ...OTHERS,
]

const charactersById = new Map(
  MHA_CHARACTERS.map(
    (character) => [character.id, character],
  ),
)

export const CHARACTER_COUNT =
  MHA_CHARACTERS.length

export function getCharacterById(
  id: string,
): PublicCharacter | undefined {
  return charactersById.get(id)
}

export function getCharactersByCategory(
  category: CharacterCategory,
): PublicCharacter[] {
  return MHA_CHARACTERS.filter(
    (character) => character.category === category,
  )
}

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

export function searchCharacters(
  query: string,
): PublicCharacter[] {
  const normalizedQuery = normalizeText(query)

  if (!normalizedQuery) {
    return [...MHA_CHARACTERS]
  }

  return MHA_CHARACTERS.filter((character) => {
    const searchableValues = [
      character.id,
      character.name,
      ...character.aliases,
      ...character.quirks,
    ]

    return searchableValues.some(
      (value) =>
        normalizeText(value).includes(normalizedQuery),
    )
  })
}

export {
  STUDENTS,
  PRO_HEROES,
  VILLAINS,
  INDEPENDENTS,
  OTHERS,
}
