
import { describe, expect, it } from 'vitest'

import {
  createMatchState,
  startMatch,
  applyEngineAction,
  decideBotAction,
  scoreBuildMatch,
  STANDARD_ENGINE_SETTINGS,
  type EngineState,
  type BotDifficulty,
} from '../../../apps/server/src/features/build'

const MATCHES = 1000

function createRandom(seed: number) {
  let value = seed >>> 0

  return (max: number): number => {
    value = (
      Math.imul(value, 1664525) +
      1013904223
    ) >>> 0

    return Math.floor(
      (value / 4294967296) * max,
    )
  }
}

function simulateMatch(
  first: BotDifficulty,
  second: BotDifficulty,
  seed: number,
) {
  const random = createRandom(seed)

  let state = createMatchState({
    id: `simulation-${seed}`,

    settings: {
      ...STANDARD_ENGINE_SETTINGS,
      mode: 'online',
    },

    players: [
      {
        id: 'first',
        username: first,
        type: 'human',
      },
      {
        id: 'second',
        username: second,
        type: 'human',
      },
    ],

    now: 1000,
  })

  state.players = state.players.map(
    (player, index) => ({
      ...player,
      type: 'bot',
      difficulty: index === 0
        ? first
        : second,
    }),
  )

  state = startMatch(
    state,
    2000,
    random,
  )

  for (
    let round = 1;
    round <= 7;
    round++
  ) {
    const now = 2000 + round * 1000

    for (const playerId of [
      'first',
      'second',
    ]) {
      for (
        let attempt = 0;
        attempt <= 2;
        attempt++
      ) {
        if (
          state.status !== 'playing' ||
          state.round?.number !== round
        ) {
          break
        }

        const player = state.players.find(
          (item) => item.id === playerId,
        )!

        const decision = decideBotAction(
          state,
          player,
          random,
        )

        if (!decision) break

        const action =
          decision.type === 'reroll'
            ? {
                type: 'reroll' as const,
                playerId,
              }
            : {
                type: 'assign-character' as const,
                playerId,
                attribute: decision.attribute,
              }

        const result = applyEngineAction(
          state,
          action,
          now,
          random,
        )

        if (!result.success) {
          throw new Error(result.error)
        }

        state = result.state

        if (
          decision.type ===
          'assign-character'
        ) {
          break
        }
      }
    }
  }

  if (state.status !== 'finished') {
    throw new Error('INCOMPLETE_SIMULATION')
  }

  return scoreBuildMatch(state)
}

function compareDifficulties(
  first: BotDifficulty,
  second: BotDifficulty,
) {
  let firstWins = 0
  let secondWins = 0
  let draws = 0

  let firstPoints = 0
  let secondPoints = 0

  for (let i = 0; i < MATCHES; i++) {
    const swapped = i % 2 === 1

    const result = simulateMatch(
      swapped ? second : first,
      swapped ? first : second,
      i + 1,
    )

    const firstId = swapped
      ? 'second'
      : 'first'

    const secondId = swapped
      ? 'first'
      : 'second'

    if (result.isDraw) {
      draws++
    } else if (
      result.winnerIds.includes(firstId)
    ) {
      firstWins++
    } else {
      secondWins++
    }

    firstPoints += result.players.find(
      (player) => player.playerId === firstId,
    )!.points

    secondPoints += result.players.find(
      (player) => player.playerId === secondId,
    )!.points
  }

  return {
    enfrentamiento: `${first} vs ${second}`,
    partidas: MATCHES,
    victoriasPrimero: firstWins,
    victoriasSegundo: secondWins,
    empates: draws,

    porcentajePrimero:
      `${(firstWins / MATCHES * 100).toFixed(1)}%`,

    porcentajeSegundo:
      `${(secondWins / MATCHES * 100).toFixed(1)}%`,

    promedioPrimero:
      (firstPoints / MATCHES).toFixed(2),

    promedioSegundo:
      (secondPoints / MATCHES).toFixed(2),
  }
}

describe('Calibración de dificultades', () => {
  it('Simula 3000 partidas entre dificultades', () => {
    const results = [
      compareDifficulties('normal', 'easy'),
      compareDifficulties('hard', 'easy'),
      compareDifficulties('hard', 'normal'),
    ]

    console.table(results)

    for (const result of results) {
      expect(
        result.victoriasPrimero +
        result.victoriasSegundo +
        result.empates,
      ).toBe(MATCHES)
    }
  }, 120000)
})
