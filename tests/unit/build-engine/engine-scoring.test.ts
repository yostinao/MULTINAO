
import { describe, expect, it } from 'vitest'

import {
  createMatchState,
  startMatch,
  tickEngine,
  scoreBuildMatch,
  createPublicMatchResult,
  rankScores,
  getPositionPoints,
  getWinnerIds,
  STANDARD_ENGINE_SETTINGS,
  ENGINE_ATTRIBUTES,
  type EngineState,
  type EngineAssignments,
  type MatchFormat,
  type CreatePlayerInput,
} from '../../../apps/server/src/features/build'

import {
  containsPrivateCharacterData,
} from '../../../apps/server/src/data/characters/character-security'

const strongIds = [
  'all-might',
  'izuku-midoriya',
  'tomura-shigaraki',
  'nezu',
  'shota-aizawa',
  'star-and-stripe',
  'mirio-togata',
]

const weakIds = [
  'eri',
  'recovery-girl',
  'la-brava',
  'usj-nomu',
  'dr-garaki',
  'yoichi-shigaraki',
  'spinner',
]

const mediumIds = [
  'katsuki-bakugo',
  'tenya-iida',
  'eijiro-kirishima',
  'momo-yaoyorozu',
  'mirko',
  'shoto-todoroki',
  'endeavor',
]

const lowIds = [
  'koji-koda',
  'minoru-mineta',
  'toru-hagakure',
  'denki-kaminari',
  'rikido-sato',
  'mashirao-ojiro',
  'yuga-aoyama',
]

function makeAssignments(
  ids: string[],
): EngineAssignments {
  return Object.fromEntries(
    ENGINE_ATTRIBUTES.map(
      (attribute, index) => [
        attribute,
        ids[index],
      ],
    ),
  )
}

function makeFinishedMatch(
  format: MatchFormat,
  builds: string[][],
): EngineState {
  const players: CreatePlayerInput[] =
    builds.map((_, index) => ({
      id: `player-${index + 1}`,
      username: `Jugador ${index + 1}`,
      type: 'human',

      ...(format === '2v2'
        ? {
            team:
              index < 2
                ? 'A' as const
                : 'B' as const,
          }
        : {}),
    }))

  const state = createMatchState({
    id: 'scoring-test',

    settings: {
      ...STANDARD_ENGINE_SETTINGS,
      format,
      mode: 'online',
    },

    players,
    now: 1000,
  })

  return {
    ...state,

    status: 'finished',
    startedAt: 2000,
    finishedAt: 62000,
    round: null,

    players: state.players.map(
      (player, index) => ({
        ...player,

        assignments: makeAssignments(
          builds[index],
        ),

        roundCompleted: true,
      }),
    ),
  }
}

describe('Clasificación y empates', () => {
  it('Ordena de mayor a menor', () => {
    const result = rankScores([
      { id: 'a', score: 20 },
      { id: 'b', score: 90 },
      { id: 'c', score: 50 },
    ])

    expect(
      result.map((entry) => entry.id),
    ).toEqual(['b', 'c', 'a'])
  })

  it('Asigna posiciones correctas', () => {
    const result = rankScores([
      { id: 'a', score: 90 },
      { id: 'b', score: 70 },
      { id: 'c', score: 50 },
    ])

    expect(
      result.map((entry) => entry.position),
    ).toEqual([1, 2, 3])
  })

  it('Comparte posiciones en empates', () => {
    const result = rankScores([
      { id: 'a', score: 90 },
      { id: 'b', score: 90 },
      { id: 'c', score: 50 },
    ])

    expect(
      result.map((entry) => entry.position),
    ).toEqual([1, 1, 3])
  })

  it('Identifica varios ganadores', () => {
    const result = rankScores([
      { id: 'a', score: 90 },
      { id: 'b', score: 90 },
      { id: 'c', score: 50 },
    ])

    expect(
      getWinnerIds(result),
    ).toEqual(['a', 'b'])
  })

  it('No modifica la lista original', () => {
    const entries = [
      { id: 'a', score: 20 },
      { id: 'b', score: 90 },
    ]

    rankScores(entries)

    expect(entries[0].id).toBe('a')
  })

  it('Rechaza puntuaciones inválidas', () => {
    expect(() =>
      rankScores([
        { id: 'a', score: NaN },
      ]),
    ).toThrow('INVALID_SCORE')
  })

  it('Rechaza identificadores duplicados', () => {
    expect(() =>
      rankScores([
        { id: 'a', score: 50 },
        { id: 'a', score: 90 },
      ]),
    ).toThrow('DUPLICATE_SCORE_ID')
  })

  it('Asigna puntos en 1 vs 1', () => {
    expect(getPositionPoints(1, 2)).toBe(1)
    expect(getPositionPoints(2, 2)).toBe(0)
  })

  it('Asigna puntos en FFA3', () => {
    expect(getPositionPoints(1, 3)).toBe(2)
    expect(getPositionPoints(2, 3)).toBe(1)
    expect(getPositionPoints(3, 3)).toBe(0)
  })

  it('Asigna puntos en FFA4', () => {
    expect(getPositionPoints(1, 4)).toBe(3)
    expect(getPositionPoints(2, 4)).toBe(2)
    expect(getPositionPoints(3, 4)).toBe(1)
    expect(getPositionPoints(4, 4)).toBe(0)
  })

  it('Rechaza posiciones inválidas', () => {
    expect(() =>
      getPositionPoints(0, 2),
    ).toThrow('INVALID_POSITION')

    expect(() =>
      getPositionPoints(3, 2),
    ).toThrow('INVALID_POSITION')
  })
})

describe('Resultados 1 vs 1', () => {
  it('Calcula los siete atributos', () => {
    const state = makeFinishedMatch(
      '1v1',
      [strongIds, weakIds],
    )

    expect(
      scoreBuildMatch(state).attributes,
    ).toHaveLength(7)
  })

  it('Identifica correctamente al ganador', () => {
    const state = makeFinishedMatch(
      '1v1',
      [strongIds, weakIds],
    )

    const result = scoreBuildMatch(state)

    expect(result.winnerIds).toEqual([
      'player-1',
    ])

    expect(result.players[0].points).toBe(7)
    expect(result.players[1].points).toBe(0)
  })

  it('Ordena correctamente la clasificación', () => {
    const state = makeFinishedMatch(
      '1v1',
      [weakIds, strongIds],
    )

    const result = scoreBuildMatch(state)

    expect(result.players[0].playerId)
      .toBe('player-2')

    expect(result.players[0].position).toBe(1)
    expect(result.players[1].position).toBe(2)
  })

  it('Detecta un empate completo', () => {
    const state = makeFinishedMatch(
      '1v1',
      [strongIds, strongIds],
    )

    const result = scoreBuildMatch(state)

    expect(result.isDraw).toBe(true)

    expect(result.winnerIds).toHaveLength(2)

    expect(
      result.players.every(
        (player) => player.position === 1,
      ),
    ).toBe(true)
  })
})

describe('Resultados FFA', () => {
  it('Calcula correctamente una partida FFA3', () => {
    const state = makeFinishedMatch(
      'ffa3',
      [strongIds, mediumIds, weakIds],
    )

    const result = scoreBuildMatch(state)

    expect(result.players).toHaveLength(3)
    expect(result.attributes).toHaveLength(7)
    expect(result.players[0].points).toBe(14)
    expect(result.winnerIds).toContain('player-1')
  })

  it('Calcula correctamente una partida FFA4', () => {
    const state = makeFinishedMatch(
      'ffa4',
      [
        strongIds,
        mediumIds,
        lowIds,
        weakIds,
      ],
    )

    const result = scoreBuildMatch(state)

    expect(result.players).toHaveLength(4)
    expect(result.players[0].points).toBe(21)
    expect(result.winnerIds).toContain('player-1')
  })

  it('Permite empates entre varios jugadores', () => {
    const state = makeFinishedMatch(
      'ffa4',
      [
        strongIds,
        strongIds,
        weakIds,
        weakIds,
      ],
    )

    const result = scoreBuildMatch(state)

    expect(result.isDraw).toBe(true)

    expect(
      result.players.map(
        (player) => player.position,
      ),
    ).toEqual([1, 1, 3, 3])
  })
})

describe('Resultados 2 vs 2', () => {
  it('Genera resultados de ambos equipos', () => {
    const state = makeFinishedMatch(
      '2v2',
      [
        strongIds,
        strongIds,
        weakIds,
        weakIds,
      ],
    )

    const result = scoreBuildMatch(state)

    expect(result.teams).toHaveLength(2)
    expect(result.players).toHaveLength(4)
  })

  it('Suma las capacidades de ambos integrantes', () => {
    const state = makeFinishedMatch(
      '2v2',
      [
        strongIds,
        strongIds,
        weakIds,
        weakIds,
      ],
    )

    const result = scoreBuildMatch(state)

    expect(result.teams?.[0].team).toBe('A')
    expect(result.teams?.[0].points).toBe(7)
    expect(result.teams?.[1].points).toBe(0)
  })

  it('Declara ganadores a los dos integrantes', () => {
    const state = makeFinishedMatch(
      '2v2',
      [
        strongIds,
        strongIds,
        weakIds,
        weakIds,
      ],
    )

    const result = scoreBuildMatch(state)

    expect(result.winnerIds).toEqual([
      'player-1',
      'player-2',
    ])

    expect(result.isDraw).toBe(false)
  })

  it('Detecta empates entre equipos', () => {
    const state = makeFinishedMatch(
      '2v2',
      [
        strongIds,
        weakIds,
        strongIds,
        weakIds,
      ],
    )

    const result = scoreBuildMatch(state)

    expect(result.isDraw).toBe(true)
    expect(result.winnerIds).toHaveLength(4)
  })
})

describe('Validación y protección de resultados', () => {
  it('Rechaza partidas no finalizadas', () => {
    const state = makeFinishedMatch(
      '1v1',
      [strongIds, weakIds],
    )

    state.status = 'playing'

    expect(() =>
      scoreBuildMatch(state),
    ).toThrow('MATCH_NOT_FINISHED')
  })

  it('Rechaza Builds incompletas', () => {
    const state = makeFinishedMatch(
      '1v1',
      [strongIds, weakIds],
    )

    delete state.players[0].assignments.speed

    expect(() =>
      scoreBuildMatch(state),
    ).toThrow('INCOMPLETE_BUILD')
  })

  it('Rechaza personajes desconocidos', () => {
    const state = makeFinishedMatch(
      '1v1',
      [strongIds, weakIds],
    )

    state.players[0].assignments.speed =
      'unknown'

    expect(() =>
      scoreBuildMatch(state),
    ).toThrow('INCOMPLETE_BUILD')
  })

  it('Rechaza personajes repetidos', () => {
    const state = makeFinishedMatch(
      '1v1',
      [strongIds, weakIds],
    )

    state.players[0].assignments.speed =
      'all-might'

    expect(() =>
      scoreBuildMatch(state),
    ).toThrow('DUPLICATE_CHARACTER')
  })

  it('No considera competitivas las partidas personalizadas', () => {
    const state = makeFinishedMatch(
      '1v1',
      [strongIds, weakIds],
    )

    state.settings.rules = 'custom'

    expect(
      scoreBuildMatch(state).competitive,
    ).toBe(false)
  })

  it('Calcula la duración en segundos', () => {
    const state = makeFinishedMatch(
      '1v1',
      [strongIds, weakIds],
    )

    expect(
      scoreBuildMatch(state).duration,
    ).toBe(60)
  })

  it('No expone valores privados al frontend', () => {
    const state = makeFinishedMatch(
      '1v1',
      [strongIds, weakIds],
    )

    const result = createPublicMatchResult(
      scoreBuildMatch(state),
    )

    expect(
      containsPrivateCharacterData(result),
    ).toBe(false)

    for (const attribute of result.attributes) {
      expect(
        Object.keys(attribute).sort(),
      ).toEqual(['attribute', 'winnerIds'])
    }
  })

  it('Conserva los ganadores en el resultado público', () => {
    const state = makeFinishedMatch(
      '1v1',
      [strongIds, weakIds],
    )

    const result = scoreBuildMatch(state)

    const publicResult =
      createPublicMatchResult(result)

    expect(publicResult.winnerIds)
      .toEqual(result.winnerIds)
  })

  it('No modifica el estado original', () => {
    const state = makeFinishedMatch(
      '1v1',
      [strongIds, weakIds],
    )

    const original = JSON.stringify(state)

    scoreBuildMatch(state)

    expect(JSON.stringify(state)).toBe(original)
  })
})

describe('Partida completa del motor', () => {
  it('Ejecuta siete rondas y calcula el resultado', () => {
    let state = createMatchState({
      id: 'complete-match',

      settings: {
        ...STANDARD_ENGINE_SETTINGS,
      },

      players: [
        {
          id: 'human',
          username: 'Jugador',
          type: 'human',
        },
        {
          id: 'bot',
          username: 'CPU',
          type: 'bot',
          difficulty: 'normal',
        },
      ],

      now: 1000,
    })

    state = startMatch(
      state,
      2000,
      () => 0,
    )

    for (let i = 0; i < 7; i++) {
      state = tickEngine(
        state,
        state.round!.endsAt,
        () => 0,
      )
    }

    expect(state.status).toBe('finished')

    const result = scoreBuildMatch(state)

    expect(result.attributes).toHaveLength(7)
    expect(result.players).toHaveLength(2)
    expect(result.category).toBe('cpu')
    expect(result.duration).toBe(210)
    expect(result.isDraw).toBe(true)

    const publicResult =
      createPublicMatchResult(result)

    expect(
      containsPrivateCharacterData(publicResult),
    ).toBe(false)
  })
})
