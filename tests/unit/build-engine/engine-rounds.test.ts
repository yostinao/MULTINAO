
import { describe, expect, it } from 'vitest'

import {
  createMatchState,
  startMatch,
  advanceRound,
  isRoundComplete,
  isLastRound,
  isRoundExpired,
  getRoundRemainingTime,
  STANDARD_ENGINE_SETTINGS,
  MHA_CHARACTER_POOL,
  ENGINE_ATTRIBUTES,
  type EngineState,
} from '../../../apps/server/src/features/build'

const random = () => 0

function createWaitingMatch() {
  return createMatchState({
    id: 'test-match',

    settings: {
      ...STANDARD_ENGINE_SETTINGS,
    },

    players: [
      {
        id: 'player-1',
        username: 'Jugador',
        type: 'human',
      },
      {
        id: 'bot-1',
        username: 'CPU',
        type: 'bot',
        difficulty: 'normal',
      },
    ],

    now: 1000,
  })
}

function createPlayingMatch() {
  return startMatch(
    createWaitingMatch(),
    2000,
    random,
  )
}

// Simula asignaciones para comprobar las rondas.
// El sistema real se implementará posteriormente.

function completeRound(
  state: EngineState,
): EngineState {
  return {
    ...state,

    players: state.players.map((player) => {
      const attribute = ENGINE_ATTRIBUTES.find(
        (key) =>
          player.assignments[key] === undefined,
      )

      if (
        !attribute ||
        !player.currentCharacterId
      ) {
        throw new Error('INVALID_TEST_STATE')
      }

      return {
        ...player,

        assignments: {
          ...player.assignments,
          [attribute]: player.currentCharacterId,
        },

        currentCharacterId: null,
        roundCompleted: true,
      }
    }),
  }
}

describe('Inicio de partida', () => {
  it('Cambia el estado a playing', () => {
    expect(
      createPlayingMatch().status,
    ).toBe('playing')
  })

  it('Inicia la primera ronda', () => {
    expect(
      createPlayingMatch().round?.number,
    ).toBe(1)
  })

  it('Registra el momento de inicio', () => {
    const state = createPlayingMatch()

    expect(state.startedAt).toBe(2000)
    expect(state.round?.startedAt).toBe(2000)
  })

  it('Establece el final de la ronda', () => {
    expect(
      createPlayingMatch().round?.endsAt,
    ).toBe(32000)
  })

  it('Entrega un personaje a cada jugador', () => {
    const state = createPlayingMatch()

    for (const player of state.players) {
      expect(MHA_CHARACTER_POOL).toContain(
        player.currentCharacterId,
      )
    }
  })

  it('Permite personajes iguales entre jugadores', () => {
    const state = createPlayingMatch()

    expect(
      state.players[0].currentCharacterId,
    ).toBe(
      state.players[1].currentCharacterId,
    )
  })

  it('Conserva los dos rerolls iniciales', () => {
    for (const player of createPlayingMatch().players) {
      expect(player.remainingRerolls).toBe(2)
    }
  })

  it('No modifica el estado anterior', () => {
    const waiting = createWaitingMatch()

    startMatch(waiting, 2000, random)

    expect(waiting.status).toBe('waiting')
    expect(waiting.round).toBeNull()

    for (const player of waiting.players) {
      expect(player.currentCharacterId).toBeNull()
    }
  })

  it('Rechaza iniciar dos veces una partida', () => {
    expect(() =>
      startMatch(
        createPlayingMatch(),
        3000,
        random,
      ),
    ).toThrow('MATCH_ALREADY_STARTED')
  })

  it('Rechaza timestamps anteriores a la creación', () => {
    expect(() =>
      startMatch(
        createWaitingMatch(),
        500,
        random,
      ),
    ).toThrow('INVALID_TIMESTAMP')
  })
})

describe('Temporizador de ronda', () => {
  it('Comienza con 30 segundos', () => {
    expect(
      getRoundRemainingTime(
        createPlayingMatch(),
        2000,
      ),
    ).toBe(30)
  })

  it('Calcula el tiempo restante', () => {
    expect(
      getRoundRemainingTime(
        createPlayingMatch(),
        12000,
      ),
    ).toBe(20)
  })

  it('Nunca devuelve tiempo negativo', () => {
    expect(
      getRoundRemainingTime(
        createPlayingMatch(),
        50000,
      ),
    ).toBe(0)
  })

  it('Detecta una ronda expirada', () => {
    expect(
      isRoundExpired(
        createPlayingMatch(),
        32000,
      ),
    ).toBe(true)
  })

  it('No expira antes del límite', () => {
    expect(
      isRoundExpired(
        createPlayingMatch(),
        31999,
      ),
    ).toBe(false)
  })

  it('Una partida en espera no tiene tiempo restante', () => {
    expect(
      getRoundRemainingTime(
        createWaitingMatch(),
      ),
    ).toBe(0)
  })
})

describe('Avance de rondas', () => {
  it('Detecta una ronda incompleta', () => {
    expect(
      isRoundComplete(
        createPlayingMatch(),
      ),
    ).toBe(false)
  })

  it('Detecta una ronda completada', () => {
    expect(
      isRoundComplete(
        completeRound(createPlayingMatch()),
      ),
    ).toBe(true)
  })

  it('Impide avanzar una ronda incompleta', () => {
    expect(() =>
      advanceRound(
        createPlayingMatch(),
        3000,
        random,
      ),
    ).toThrow('ROUND_NOT_COMPLETED')
  })

  it('Impide avanzar antes de iniciar la partida', () => {
    expect(() =>
      advanceRound(
        createWaitingMatch(),
        3000,
        random,
      ),
    ).toThrow('MATCH_NOT_PLAYING')
  })

  it('Avanza a la segunda ronda', () => {
    const state = advanceRound(
      completeRound(createPlayingMatch()),
      3000,
      random,
    )

    expect(state.round?.number).toBe(2)
  })

  it('Restablece el temporizador de la ronda', () => {
    const state = advanceRound(
      completeRound(createPlayingMatch()),
      3000,
      random,
    )

    expect(state.round?.startedAt).toBe(3000)
    expect(state.round?.endsAt).toBe(33000)
  })

  it('Conserva los atributos asignados', () => {
    const completed = completeRound(
      createPlayingMatch(),
    )

    const next = advanceRound(
      completed,
      3000,
      random,
    )

    expect(next.players[0].assignments).toEqual(
      completed.players[0].assignments,
    )
  })

  it('No vuelve a entregar personajes asignados', () => {
    const state = advanceRound(
      completeRound(createPlayingMatch()),
      3000,
      random,
    )

    for (const player of state.players) {
      expect(
        Object.values(player.assignments),
      ).not.toContain(player.currentCharacterId)
    }
  })

  it('Restablece el estado de ronda completada', () => {
    const state = advanceRound(
      completeRound(createPlayingMatch()),
      3000,
      random,
    )

    for (const player of state.players) {
      expect(player.roundCompleted).toBe(false)
    }
  })

  it('Conserva los rerolls restantes', () => {
    const completed = completeRound(
      createPlayingMatch(),
    )

    completed.players[0].remainingRerolls = 1

    const next = advanceRound(
      completed,
      3000,
      random,
    )

    expect(
      next.players[0].remainingRerolls,
    ).toBe(1)
  })

  it('Rechaza una marca de ronda completa sin asignaciones', () => {
    const state = createPlayingMatch()

    for (const player of state.players) {
      player.roundCompleted = true
    }

    expect(isRoundComplete(state)).toBe(false)
  })

  it('Identifica la última ronda', () => {
    let state = createPlayingMatch()

    for (let i = 1; i < 7; i++) {
      state = advanceRound(
        completeRound(state),
        2000 + i * 1000,
        random,
      )
    }

    expect(state.round?.number).toBe(7)
    expect(isLastRound(state)).toBe(true)
  })

  it('Finaliza después de siete rondas', () => {
    let state = createPlayingMatch()

    for (let i = 1; i <= 7; i++) {
      state = advanceRound(
        completeRound(state),
        2000 + i * 1000,
        random,
      )
    }

    expect(state.status).toBe('finished')
    expect(state.finishedAt).toBe(9000)
    expect(state.round).toBeNull()
  })

  it('Finaliza con siete personajes únicos por jugador', () => {
    let state = createPlayingMatch()

    for (let i = 1; i <= 7; i++) {
      state = advanceRound(
        completeRound(state),
        2000 + i * 1000,
        random,
      )
    }

    for (const player of state.players) {
      const ids = Object.values(
        player.assignments,
      )

      expect(ids).toHaveLength(7)
      expect(new Set(ids).size).toBe(7)
      expect(player.currentCharacterId).toBeNull()
    }
  })
})
