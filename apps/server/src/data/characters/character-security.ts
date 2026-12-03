
import type {
  PublicCharacter,
  PublicBuildResult,
} from '@multinao/shared'

import type {
  PrivateCharacter,
} from './character-stats.types'

export function toPublicCharacter(
  character: PrivateCharacter,
): PublicCharacter {
  const data = character.publicData

  return {
    id: data.id,
    name: data.name,
    aliases: [...data.aliases],
    universeId: data.universeId,
    category: data.category,
    quirks: [...data.quirks],
    portrait: data.portrait,
    render: data.render,
  }
}

export function toPublicBuildResult(
  result: PublicBuildResult,
): PublicBuildResult {
  return {
    matchId: result.matchId,

    players: result.players.map((player) => ({
      playerId: player.playerId,
      username: player.username,
      position: player.position,
      points: player.points,
      attributesWon: player.attributesWon,
    })),

    attributes: result.attributes.map((item) => ({
      attribute: item.attribute,
      winnerIds: [...item.winnerIds],
    })),

    winnerIds: [...result.winnerIds],
  }
}

const PRIVATE_KEYS = new Set([
  'stats',
  'evaluationnotes',
  'privatestats',
  'characterstats',
  'internalstats',
  'rawstats',
  'rawscore',
  'rawscores',
  'internalvalue',
  'internalvalues',
  'strength',
  'speed',
  'endurance',
  'intelligence',
  'combat',
  'quirk',
  'quirkcontrol',
])

export function containsPrivateCharacterData(
  value: unknown,
): boolean {
  if (
    typeof value !== 'object' ||
    value === null
  ) {
    return false
  }

  if (Array.isArray(value)) {
    return value.some(
      containsPrivateCharacterData,
    )
  }

  return Object.entries(value).some(
    ([key, nestedValue]) => {
      if (PRIVATE_KEYS.has(key.toLowerCase())) {
        return true
      }

      return containsPrivateCharacterData(
        nestedValue,
      )
    },
  )
}

export function assertPublicCharacterData(
  value: unknown,
): void {
  if (containsPrivateCharacterData(value)) {
    throw new Error(
      'Private character data detected in public payload',
    )
  }
}
