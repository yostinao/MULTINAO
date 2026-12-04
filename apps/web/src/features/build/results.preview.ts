
import {
  BUILD_ATTRIBUTES,
  type BuildAssignments,
} from './build.types'

import {
  PREVIEW_CHARACTERS,
} from './build.preview'

import type {
  BuildResult,
  MatchOutcome,
  ResultPlayer,
} from './results.types'

import type {
  GameFormat,
} from '../rooms/room.types'

import {
  getRoomCapacity,
} from '../rooms/room.utils'

export function createPreviewResult(
  format: GameFormat = '1v1',
  outcome: MatchOutcome = 'victory',
): BuildResult {
  const capacity = getRoomCapacity(format)

  const players: ResultPlayer[] = Array.from(
    { length: capacity },
    (_, index) => {
      const assignments: BuildAssignments = {}

      BUILD_ATTRIBUTES.forEach(
        (attribute, attributeIndex) => {
          assignments[attribute] =
            PREVIEW_CHARACTERS[
              (attributeIndex + index * 3) %
              PREVIEW_CHARACTERS.length
            ]
        },
      )

      return {
        id: `player-${index + 1}`,
        name: index === 0
          ? 'Invitado'
          : capacity === 2
            ? 'CPU Normal'
            : `Jugador ${index + 1}`,
        isLocal: index === 0,
        isBot: capacity === 2 && index === 1,
        assignments,
        position: 1,
        points: 0,
        attributesWon: 0,
        team: format === '2v2'
          ? index < 2 ? 'A' : 'B'
          : undefined,
      }
    },
  )

  const attributes = BUILD_ATTRIBUTES.map(
    (attribute, index) => {
      let winnerIndexes: number[]

      if (format === '2v2') {
        if (outcome === 'draw' && index === 6) {
          winnerIndexes = [0, 1, 2, 3]
        } else {
          const localWins = outcome === 'draw'
            ? index < 3
            : outcome === 'victory'
              ? index < 4
              : index >= 4

          winnerIndexes = localWins
            ? [0, 1]
            : [2, 3]
        }
      } else if (capacity === 2) {
        if (outcome === 'draw' && index === 6) {
          winnerIndexes = [0, 1]
        } else {
          const localWins = outcome === 'draw'
            ? index < 3
            : outcome === 'victory'
              ? index < 4
              : index >= 4

          winnerIndexes = localWins
            ? [0]
            : [1]
        }
      } else {
        winnerIndexes = outcome === 'draw'
          ? index === 6
            ? [0, 1]
            : [index % 2]
          : [
              index < 4
                ? outcome === 'victory' ? 0 : 1
                : (index - 3) % capacity,
            ]
      }

      winnerIndexes.forEach((winnerIndex) => {
        players[winnerIndex].attributesWon += 1
        players[winnerIndex].points += 1
      })

      return {
        attribute,
        winnerIds: winnerIndexes.map(
          (winnerIndex) => players[winnerIndex].id,
        ),
      }
    },
  )

  const sortedPlayers = [...players].sort(
    (a, b) => b.points - a.points,
  )

  sortedPlayers.forEach((player, index) => {
    const previous = sortedPlayers[index - 1]

    player.position =
      previous && previous.points === player.points
        ? previous.position
        : index + 1
  })

  const winnerIds = sortedPlayers
    .filter((player) => player.position === 1)
    .map((player) => player.id)

  return {
    id: 'preview',
    format,
    outcome,
    players: sortedPlayers,
    attributes,
    winnerIds,
    duration: 147,
    competitive: false,
  }
}
