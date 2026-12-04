
import type {
  BuildAttributeKey,
  PublicBuildResult,
} from '@multinao/shared'

import {
  requireCharacterStats,
  hasCharacterEvaluation,
} from '../../../data/characters/my-hero-academia'

import {
  toPublicBuildResult,
  assertPublicCharacterData,
} from '../../../data/characters/character-security'

import {
  ENGINE_ATTRIBUTES,
  MATCH_CAPACITY,
} from '../engine/engine.constants'

import type {
  EngineState,
  EnginePlayer,
  Team,
} from '../engine/engine.types'

import {
  getParticipantCategory,
} from '../engine/engine.state'

import {
  rankScores,
  getPositionPoints,
  getWinnerIds,
} from './scoring.utils'

import type {
  AttributeScore,
  BuildScoringResult,
  ScoredPlayer,
  ScoredTeam,
} from './scoring.types'

function validateFinishedMatch(
  state: EngineState,
): void {
  if (state.status !== 'finished') {
    throw new Error('MATCH_NOT_FINISHED')
  }

  if (
    state.startedAt === null ||
    state.finishedAt === null ||
    state.finishedAt < state.startedAt
  ) {
    throw new Error('INVALID_MATCH_TIMESTAMPS')
  }

  if (
    state.players.length !==
    MATCH_CAPACITY[state.settings.format]
  ) {
    throw new Error('INVALID_PLAYERS')
  }

  const playerIds = state.players.map(
    (player) => player.id,
  )

  if (
    new Set(playerIds).size !==
    playerIds.length
  ) {
    throw new Error('INVALID_PLAYERS')
  }

  if (state.settings.format === '2v2') {
    for (const team of ['A', 'B']) {
      if (
        state.players.filter(
          (player) => player.team === team,
        ).length !== 2
      ) {
        throw new Error('INVALID_TEAMS')
      }
    }
  }

  for (const player of state.players) {
    const ids = ENGINE_ATTRIBUTES.map(
      (attribute) =>
        player.assignments[attribute],
    )

    if (
      Object.keys(player.assignments).length !== 7 ||
      ids.some(
        (id) =>
          !id ||
          !hasCharacterEvaluation(id),
      )
    ) {
      throw new Error('INCOMPLETE_BUILD')
    }

    if (new Set(ids).size !== 7) {
      throw new Error('DUPLICATE_CHARACTER')
    }
  }
}

function getAttributeValue(
  player: EnginePlayer,
  attribute: BuildAttributeKey,
): number {
  const characterId =
    player.assignments[attribute]

  if (!characterId) {
    throw new Error('INCOMPLETE_BUILD')
  }

  const stats = requireCharacterStats(
    characterId,
  )

  return stats[attribute]
}

function scoreIndividualAttribute(
  state: EngineState,
  attribute: BuildAttributeKey,
): AttributeScore {
  const ranking = rankScores(
    state.players.map((player) => ({
      id: player.id,
      score: getAttributeValue(
        player,
        attribute,
      ),
    })),
  )

  return {
    attribute,

    players: ranking.map((entry) => ({
      playerId: entry.id,
      value: entry.score,
      position: entry.position,
      points: getPositionPoints(
        entry.position,
        state.players.length,
      ),
    })),

    winnerIds: getWinnerIds(ranking),
  }
}

function scoreTeamAttribute(
  state: EngineState,
  attribute: BuildAttributeKey,
): AttributeScore {
  const teams: Team[] = ['A', 'B']

  const teamScores = teams.map((team) => ({
    id: team,

    score: state.players
      .filter(
        (player) => player.team === team,
      )
      .reduce(
        (sum, player) =>
          sum + getAttributeValue(
            player,
            attribute,
          ),
        0,
      ),
  }))

  const ranking = rankScores(teamScores)

  const winningTeams =
    getWinnerIds(ranking) as Team[]

  return {
    attribute,

    players: state.players.map((player) => {
      const teamRank = ranking.find(
        (entry) => entry.id === player.team,
      )

      if (!teamRank) {
        throw new Error('INVALID_TEAMS')
      }

      return {
        playerId: player.id,

        value: getAttributeValue(
          player,
          attribute,
        ),

        position: teamRank.position,

        points: getPositionPoints(
          teamRank.position,
          2,
        ),
      }
    }),

    winnerIds: state.players
      .filter(
        (player) =>
          player.team !== undefined &&
          winningTeams.includes(player.team),
      )
      .map((player) => player.id),

    winningTeams,
  }
}

function scoreIndividualMatch(
  state: EngineState,
  attributes: AttributeScore[],
): {
  players: ScoredPlayer[]
  winnerIds: string[]
} {
  const totals = state.players.map(
    (player) => ({
      id: player.id,

      score: attributes.reduce(
        (sum, attribute) => {
          const result =
            attribute.players.find(
              (item) =>
                item.playerId === player.id,
            )

          return sum + (result?.points ?? 0)
        },
        0,
      ),
    }),
  )

  const ranking = rankScores(totals)

  const players = ranking.map(
    (entry): ScoredPlayer => {
      const player = state.players.find(
        (item) => item.id === entry.id,
      )!

      return {
        playerId: player.id,
        username: player.username,
        position: entry.position,
        points: entry.score,

        attributesWon: attributes.filter(
          (attribute) =>
            attribute.winnerIds.includes(
              player.id,
            ),
        ).length,
      }
    },
  )

  return {
    players,
    winnerIds: getWinnerIds(ranking),
  }
}

function scoreTeamMatch(
  state: EngineState,
  attributes: AttributeScore[],
): {
  players: ScoredPlayer[]
  teams: ScoredTeam[]
  winnerIds: string[]
} {
  const teams: Team[] = ['A', 'B']

  const totals = teams.map((team) => ({
    id: team,

    score: attributes.filter(
      (attribute) =>
        attribute.winningTeams?.includes(
          team,
        ),
    ).length,
  }))

  const ranking = rankScores(totals)

  const scoredTeams = ranking.map(
    (entry): ScoredTeam => ({
      team: entry.id as Team,
      position: entry.position,
      points: entry.score,
      attributesWon: entry.score,

      playerIds: state.players
        .filter(
          (player) =>
            player.team === entry.id,
        )
        .map((player) => player.id),
    }),
  )

  const players = scoredTeams.flatMap(
    (team) =>
      state.players
        .filter(
          (player) => player.team === team.team,
        )
        .map(
          (player): ScoredPlayer => ({
            playerId: player.id,
            username: player.username,
            team: team.team,
            position: team.position,
            points: team.points,
            attributesWon: team.attributesWon,
          }),
        ),
  )

  return {
    players,
    teams: scoredTeams,

    winnerIds: scoredTeams
      .filter((team) => team.position === 1)
      .flatMap((team) => team.playerIds),
  }
}

export function scoreBuildMatch(
  state: EngineState,
): BuildScoringResult {
  validateFinishedMatch(state)

  const isTeamMatch =
    state.settings.format === '2v2'

  const attributes = ENGINE_ATTRIBUTES.map(
    (attribute) =>
      isTeamMatch
        ? scoreTeamAttribute(state, attribute)
        : scoreIndividualAttribute(
            state,
            attribute,
          ),
  )

  const teamResult = isTeamMatch
    ? scoreTeamMatch(state, attributes)
    : null

  const result =
    teamResult ??
    scoreIndividualMatch(state, attributes)

  return {
    matchId: state.id,
    format: state.settings.format,
    rules: state.settings.rules,
    category: getParticipantCategory(state),

    competitive:
      state.settings.rules === 'standard',

    players: result.players,
    attributes,

    ...(teamResult
      ? { teams: teamResult.teams }
      : {}),

    winnerIds: result.winnerIds,

    isDraw: teamResult
      ? teamResult.teams.filter(
          (team) => team.position === 1,
        ).length > 1
      : result.winnerIds.length > 1,

    duration: Math.floor(
      (
        state.finishedAt! -
        state.startedAt!
      ) / 1000,
    ),
  }
}

export function createPublicMatchResult(
  result: BuildScoringResult,
): PublicBuildResult {
  const publicResult =
    toPublicBuildResult({
      matchId: result.matchId,
      players: result.players,
      attributes: result.attributes,
      winnerIds: result.winnerIds,
    })

  assertPublicCharacterData(publicResult)

  return publicResult
}
