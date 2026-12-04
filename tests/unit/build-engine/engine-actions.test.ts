
import { describe, expect, it } from 'vitest'

import {
  createMatchState,
  startMatch,
  applyEngineAction,
  tickEngine,
  getFreeAttributes,
  isEngineAction,
  ENGINE_ATTRIBUTES,
  STANDARD_ENGINE_SETTINGS,
  type EngineState,
  type EngineActionResult,
} from '../../../apps/server/src/features/build'

const random = () => 0

function waitingMatch() {
  return createMatchState({
    id: 'test-match',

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
}

function playingMatch() {
  return startMatch(
    waitingMatch(),
    2000,
    random,
  )
}

function unwrap(
  result: EngineActionResult,
): EngineState {
  if (!result.success) {
    throw new Error(result.error)
  }

  return result.state
}

function assign(
  state: EngineState,
  playerId: string,
  attribute: typeof ENGINE_ATTRIBUTES[number],
  now = 3000,
) {
  return applyEngineAction(
    state,
    {
      type: 'assign-character',
      playerId,
      attribute,
    },
    now,
    random,
  )
}

function reroll(
  state: EngineState,
  playerId = 'human',
  now = 3000,
) {
  return applyEngineAction(
    state,
    {
      type: 'reroll',
      playerId,
    },
    now,
    random,
  )
}

describe('Asignación de atributos', () => {
  it('Asigna el personaje actual', () => {
    const state = playingMatch()

    const next = unwrap(
      assign(state, 'human', 'strength'),
    )

    expect(
      next.players[0].assignments.strength,
    ).toBe(
      state.players[0].currentCharacterId,
    )
  })

  it('Marca la ronda como completada', () => {
    const next = unwrap(
      assign(
        playingMatch(),
        'human',
        'strength',
      ),
    )

    expect(
      next.players[0].roundCompleted,
    ).toBe(true)
  })

  it('Retira el personaje actual', () => {
    const next = unwrap(
      assign(
        playingMatch(),
        'human',
        'strength',
      ),
    )

    expect(
      next.players[0].currentCharacterId,
    ).toBeNull()
  })

  it('No modifica el estado anterior', () => {
    const state = playingMatch()

    assign(state, 'human', 'strength')

    expect(
      state.players[0].assignments,
    ).toEqual({})
  })

  it('No avanza si falta otro jugador', () => {
    const next = unwrap(
      assign(
        playingMatch(),
        'human',
        'strength',
      ),
    )

    expect(next.round?.number).toBe(1)
  })

  it('Avanza cuando todos han elegido', () => {
    let state = playingMatch()

    state = unwrap(
      assign(state, 'human', 'strength'),
    )

    state = unwrap(
      assign(state, 'bot', 'speed'),
    )

    expect(state.round?.number).toBe(2)
  })

  it('Impide elegir dos veces en una ronda', () => {
    const state = unwrap(
      assign(
        playingMatch(),
        'human',
        'strength',
      ),
    )

    expect(
      assign(state, 'human', 'speed'),
    ).toEqual({
      success: false,
      error: 'ROUND_ALREADY_COMPLETED',
    })
  })

  it('Impide sobrescribir atributos', () => {
    let state = playingMatch()

    state = unwrap(
      assign(state, 'human', 'strength'),
    )

    state = unwrap(
      assign(state, 'bot', 'speed'),
    )

    expect(
      assign(state, 'human', 'strength'),
    ).toEqual({
      success: false,
      error: 'ATTRIBUTE_ALREADY_ASSIGNED',
    })
  })

  it('Rechaza personajes ya utilizados', () => {
    const state = playingMatch()

    state.players[0].assignments.speed =
      state.players[0].currentCharacterId!

    expect(
      assign(state, 'human', 'strength'),
    ).toEqual({
      success: false,
      error: 'CHARACTER_ALREADY_USED',
    })
  })

  it('Completa una partida de siete rondas', () => {
    let state = playingMatch()

    for (
      let i = 0;
      i < ENGINE_ATTRIBUTES.length;
      i++
    ) {
      const attribute = ENGINE_ATTRIBUTES[i]
      const now = 3000 + i * 1000

      state = unwrap(
        assign(state, 'human', attribute, now),
      )

      state = unwrap(
        assign(state, 'bot', attribute, now),
      )
    }

    expect(state.status).toBe('finished')

    for (const player of state.players) {
      const ids = Object.values(
        player.assignments,
      )

      expect(ids).toHaveLength(7)
      expect(new Set(ids).size).toBe(7)
    }
  })
})

describe('Sistema de rerolls', () => {
  it('Cambia el personaje actual', () => {
    const state = playingMatch()
    const next = unwrap(reroll(state))

    expect(
      next.players[0].currentCharacterId,
    ).not.toBe(
      state.players[0].currentCharacterId,
    )
  })

  it('Consume un reroll', () => {
    const next = unwrap(
      reroll(playingMatch()),
    )

    expect(
      next.players[0].remainingRerolls,
    ).toBe(1)
  })

  it('Permite utilizar los dos rerolls', () => {
    let state = playingMatch()

    state = unwrap(reroll(state))
    state = unwrap(reroll(state))

    expect(
      state.players[0].remainingRerolls,
    ).toBe(0)
  })

  it('Rechaza un tercer reroll', () => {
    let state = playingMatch()

    state = unwrap(reroll(state))
    state = unwrap(reroll(state))

    expect(reroll(state)).toEqual({
      success: false,
      error: 'NO_REROLLS_AVAILABLE',
    })
  })

  it('No consume rerolls de otros jugadores', () => {
    const state = unwrap(
      reroll(playingMatch()),
    )

    expect(
      state.players[1].remainingRerolls,
    ).toBe(2)
  })

  it('No reinicia el temporizador', () => {
    const state = playingMatch()
    const next = unwrap(reroll(state))

    expect(next.round).toEqual(state.round)
  })

  it('No modifica las asignaciones', () => {
    const state = unwrap(
      reroll(playingMatch()),
    )

    expect(
      state.players[0].assignments,
    ).toEqual({})
  })

  it('Rechaza rerolls después de elegir', () => {
    const state = unwrap(
      assign(
        playingMatch(),
        'human',
        'strength',
      ),
    )

    expect(reroll(state)).toEqual({
      success: false,
      error: 'ROUND_ALREADY_COMPLETED',
    })
  })

  it('Conserva el consumo entre rondas', () => {
    let state = playingMatch()

    state = unwrap(reroll(state))

    state = unwrap(
      assign(state, 'human', 'strength'),
    )

    state = unwrap(
      assign(state, 'bot', 'strength'),
    )

    expect(state.round?.number).toBe(2)

    expect(
      state.players[0].remainingRerolls,
    ).toBe(1)
  })
})

describe('Temporizadores', () => {
  it('No modifica una ronda activa', () => {
    const state = playingMatch()

    expect(
      tickEngine(state, 10000, random),
    ).toBe(state)
  })

  it('Asigna automáticamente al expirar', () => {
    const state = tickEngine(
      playingMatch(),
      32000,
      random,
    )

    for (const player of state.players) {
      expect(
        Object.keys(player.assignments),
      ).toHaveLength(1)
    }
  })

  it('Avanza después de expirar', () => {
    const state = tickEngine(
      playingMatch(),
      32000,
      random,
    )

    expect(state.round?.number).toBe(2)
  })

  it('Conserva las asignaciones manuales', () => {
    const state = unwrap(
      assign(
        playingMatch(),
        'human',
        'speed',
      ),
    )

    const next = tickEngine(
      state,
      32000,
      random,
    )

    expect(
      next.players[0].assignments,
    ).toEqual(
      state.players[0].assignments,
    )
  })

  it('No consume rerolls al expirar', () => {
    const state = tickEngine(
      playingMatch(),
      32000,
      random,
    )

    for (const player of state.players) {
      expect(
        player.remainingRerolls,
      ).toBe(2)
    }
  })

  it('Selecciona únicamente atributos libres', () => {
    const player = playingMatch().players[0]

    player.assignments.strength = 'all-might'

    const attributes = getFreeAttributes(player)

    expect(attributes).toHaveLength(6)
    expect(attributes).not.toContain('strength')
  })

  it('Finaliza una partida por tiempo', () => {
    let state = playingMatch()

    for (let i = 0; i < 7; i++) {
      state = tickEngine(
        state,
        state.round!.endsAt,
        random,
      )
    }

    expect(state.status).toBe('finished')

    for (const player of state.players) {
      expect(
        Object.keys(player.assignments),
      ).toHaveLength(7)

      expect(
        new Set(
          Object.values(player.assignments),
        ).size,
      ).toBe(7)
    }
  })

  it('No modifica partidas en espera', () => {
    const state = waitingMatch()

    expect(
      tickEngine(state, 32000, random),
    ).toBe(state)
  })
})

describe('Validación de acciones', () => {
  it('Rechaza acciones antes de iniciar', () => {
    expect(
      assign(
        waitingMatch(),
        'human',
        'strength',
      ),
    ).toEqual({
      success: false,
      error: 'MATCH_NOT_PLAYING',
    })
  })

  it('Rechaza jugadores desconocidos', () => {
    expect(
      assign(
        playingMatch(),
        'unknown',
        'strength',
      ),
    ).toEqual({
      success: false,
      error: 'PLAYER_NOT_FOUND',
    })
  })

  it('Rechaza asignaciones fuera de tiempo', () => {
    expect(
      assign(
        playingMatch(),
        'human',
        'strength',
        32000,
      ),
    ).toEqual({
      success: false,
      error: 'ROUND_EXPIRED',
    })
  })

  it('Rechaza rerolls fuera de tiempo', () => {
    expect(
      reroll(
        playingMatch(),
        'human',
        32000,
      ),
    ).toEqual({
      success: false,
      error: 'ROUND_EXPIRED',
    })
  })

  it('Reconoce una asignación válida', () => {
    expect(
      isEngineAction({
        type: 'assign-character',
        playerId: 'human',
        attribute: 'strength',
      }),
    ).toBe(true)
  })

  it('Reconoce un reroll válido', () => {
    expect(
      isEngineAction({
        type: 'reroll',
        playerId: 'human',
      }),
    ).toBe(true)
  })

  it('Rechaza atributos desconocidos', () => {
    expect(
      isEngineAction({
        type: 'assign-character',
        playerId: 'human',
        attribute: 'luck',
      }),
    ).toBe(false)
  })

  it('Rechaza acciones desconocidas', () => {
    expect(
      isEngineAction({
        type: 'cheat',
        playerId: 'human',
      }),
    ).toBe(false)
  })

  it('Rechaza acciones malformadas', () => {
    for (const value of [
      null,
      undefined,
      123,
      'reroll',
      [],
      {},
      { type: 'reroll' },
    ]) {
      expect(
        isEngineAction(value),
      ).toBe(false)
    }
  })
})
