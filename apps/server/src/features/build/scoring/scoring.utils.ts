
import type {
  RankedScore,
} from './scoring.types'

export interface ScoreEntry {
  id: string
  score: number
}

export function rankScores(
  entries: readonly ScoreEntry[],
): RankedScore[] {
  if (
    entries.some(
      (entry) => !Number.isFinite(entry.score),
    )
  ) {
    throw new Error('INVALID_SCORE')
  }

  if (
    new Set(entries.map((entry) => entry.id))
      .size !== entries.length
  ) {
    throw new Error('DUPLICATE_SCORE_ID')
  }

  const sorted = [...entries].sort(
    (a, b) => b.score - a.score,
  )

  let position = 0

  return sorted.map((entry, index) => {
    if (
      index === 0 ||
      entry.score !== sorted[index - 1].score
    ) {
      position = index + 1
    }

    return {
      id: entry.id,
      score: entry.score,
      position,
    }
  })
}

export function getPositionPoints(
  position: number,
  participantCount: number,
): number {
  if (
    !Number.isInteger(position) ||
    !Number.isInteger(participantCount) ||
    participantCount < 2 ||
    participantCount > 4 ||
    position < 1 ||
    position > participantCount
  ) {
    throw new Error('INVALID_POSITION')
  }

  return participantCount - position
}

export function getWinnerIds(
  ranking: readonly RankedScore[],
): string[] {
  return ranking
    .filter((entry) => entry.position === 1)
    .map((entry) => entry.id)
}
