
import { describe, expect, it } from 'vitest'

import {
  createMatchState,
  getEnginePlayer,
  getParticipantCategory,
  isValidEngineSettings,
  STANDARD_ENGINE_SETTINGS,
  type EngineSettings,
  type CreatePlayerInput,
} from '../../../apps/server/src/features/build'

const human: CreatePlayerInput = {
  id: 'player-1',
  username: 'Jugador',
  type: 'human',
}

const secondHuman: CreatePlayerInput = {
  id: 'player-2',
  username: 'Jugador 2',
  type: 'human',
}

const bot: CreatePlayerInput = {
  id: 'bot-1',
  username: 'CPU',
  type: 'bot',
  difficulty: 'normal',
}

function createTestMatch(
  players = [human, bot],
  settings: EngineSettings = {
    ...STANDARD_ENGINE_SETTINGS,
  },
) {
  return createMatchState({
    id: 'test-match',
    players,
    settings,
    now: 1000,
  })
}

describe('Configuración de partidas', () => {
  it('Acepta las reglas estándar', () => {
    expect(
      isValidEngineSettings({
        ...STANDARD_ENGINE_SETTINGS,
      }),
    ).toBe(true)
  })

  it('Rechaza un universo desconocido', () => {
    expect(
      isValidEngineSettings({
        ...STANDARD_ENGINE_SETTINGS,
        universeId: 'unknown',
      }),
    ).toBe(false)
  })

  it('Rechaza una cantidad incorrecta de rondas', () => {
    expect(
      isValidEngineSettings({
        ...STANDARD_ENGINE_SETTINGS,
        rounds: 5,
      }),
    ).toBe(false)
  })

  it('Rechaza formatos grupales contra CPU', () => {
    expect(
      isValidEngineSettings({
        ...STANDARD_ENGINE_SETTINGS,
        format: 'ffa4',
      }),
    ).toBe(false)
  })

  it('Rechaza cambios en reglas estándar', () => {
    expect(
      isValidEngineSettings({
        ...STANDARD_ENGINE_SETTINGS,
        rerolls: 5,
      }),
    ).toBe(false)
  })

  it('Acepta reglas personalizadas válidas', () => {
    expect(
      isValidEngineSettings({
        ...STANDARD_ENGINE_SETTINGS,
        rules: 'custom',
        roundTime: 45,
        rerolls: 3,
      }),
    ).toBe(true)
  })

  it('Rechaza temporizadores fuera del límite', () => {
    expect(
      isValidEngineSettings({
        ...STANDARD_ENGINE_SETTINGS,
        rules: 'custom',
        roundTime: 10,
      }),
    ).toBe(false)
  })

  it('Rechaza rerolls fuera del límite', () => {
    expect(
      isValidEngineSettings({
        ...STANDARD_ENGINE_SETTINGS,
        rules: 'custom',
        rerolls: 6,
      }),
    ).toBe(false)
  })

  it('Rechaza valores decimales', () => {
    expect(
      isValidEngineSettings({
        ...STANDARD_ENGINE_SETTINGS,
        rules: 'custom',
        rerolls: 2.5,
      }),
    ).toBe(false)
  })
})

describe('Estado inicial de la partida', () => {
  it('Crea una partida en espera', () => {
    const state = createTestMatch()

    expect(state.status).toBe('waiting')
    expect(state.id).toBe('test-match')
  })

  it('Crea dos participantes', () => {
    expect(
      createTestMatch().players,
    ).toHaveLength(2)
  })

  it('No inicia ninguna ronda automáticamente', () => {
    const state = createTestMatch()

    expect(state.round).toBeNull()
    expect(state.startedAt).toBeNull()
    expect(state.finishedAt).toBeNull()
  })

  it('Registra el momento de creación', () => {
    expect(
      createTestMatch().createdAt,
    ).toBe(1000)
  })

  it('Los participantes comienzan sin atributos', () => {
    for (const player of createTestMatch().players) {
      expect(player.assignments).toEqual({})
      expect(player.currentCharacterId).toBeNull()
      expect(player.roundCompleted).toBe(false)
    }
  })

  it('Cada participante comienza con dos rerolls', () => {
    for (const player of createTestMatch().players) {
      expect(player.remainingRerolls).toBe(2)
    }
  })

  it('Los participantes comienzan conectados', () => {
    for (const player of createTestMatch().players) {
      expect(player.connected).toBe(true)
      expect(player.abandoned).toBe(false)
    }
  })

  it('Conserva la dificultad de la CPU', () => {
    const state = createTestMatch()

    expect(
      getEnginePlayer(state, 'bot-1')?.difficulty,
    ).toBe('normal')
  })

  it('Permite recuperar jugadores por ID', () => {
    const state = createTestMatch()

    expect(
      getEnginePlayer(state, 'player-1')?.username,
    ).toBe('Jugador')

    expect(
      getEnginePlayer(state, 'unknown'),
    ).toBeUndefined()
  })

  it('Mantiene independientes los estados de jugadores', () => {
    const state = createTestMatch()

    state.players[0].assignments.strength =
      'all-might'

    expect(
      state.players[1].assignments,
    ).toEqual({})
  })

  it('Rechaza configuraciones inválidas', () => {
    expect(() =>
      createTestMatch(
        [human, bot],
        {
          ...STANDARD_ENGINE_SETTINGS,
          rounds: 3,
        },
      ),
    ).toThrow('INVALID_SETTINGS')
  })

  it('Rechaza participantes insuficientes', () => {
    expect(() =>
      createTestMatch([human]),
    ).toThrow('INVALID_PLAYERS')
  })

  it('Rechaza identificadores duplicados', () => {
    expect(() =>
      createTestMatch([
        human,
        { ...bot, id: human.id },
      ]),
    ).toThrow('INVALID_PLAYERS')
  })

  it('Rechaza bots sin dificultad', () => {
    expect(() =>
      createTestMatch([
        human,
        { ...bot, difficulty: undefined },
      ]),
    ).toThrow('INVALID_PLAYERS')
  })

  it('Rechaza partidas CPU con dos humanos', () => {
    expect(() =>
      createTestMatch([human, secondHuman]),
    ).toThrow('INVALID_PLAYERS')
  })

  it('Acepta partidas online con dos humanos', () => {
    const state = createTestMatch(
      [human, secondHuman],
      {
        ...STANDARD_ENGINE_SETTINGS,
        mode: 'online',
      },
    )

    expect(state.players).toHaveLength(2)
  })

  it('Rechaza partidas online con un solo humano', () => {
    expect(() =>
      createTestMatch(
        [human, bot],
        {
          ...STANDARD_ENGINE_SETTINGS,
          mode: 'online',
        },
      ),
    ).toThrow('INVALID_PLAYERS')
  })

  it('Acepta partidas FFA mixtas', () => {
    const state = createTestMatch(
      [human, secondHuman, bot],
      {
        ...STANDARD_ENGINE_SETTINGS,
        mode: 'online',
        format: 'ffa3',
      },
    )

    expect(state.players).toHaveLength(3)
    expect(getParticipantCategory(state)).toBe('mixed')
  })

  it('Acepta equipos de dos integrantes', () => {
    const state = createTestMatch(
      [
        { ...human, team: 'A' },
        { ...bot, team: 'A' },
        { ...secondHuman, team: 'B' },
        { ...bot, id: 'bot-2', team: 'B' },
      ],
      {
        ...STANDARD_ENGINE_SETTINGS,
        mode: 'online',
        format: '2v2',
      },
    )

    expect(state.players).toHaveLength(4)
  })

  it('Rechaza equipos desbalanceados', () => {
    expect(() =>
      createTestMatch(
        [
          { ...human, team: 'A' },
          { ...bot, team: 'A' },
          { ...secondHuman, team: 'A' },
          { ...bot, id: 'bot-2', team: 'B' },
        ],
        {
          ...STANDARD_ENGINE_SETTINGS,
          mode: 'online',
          format: '2v2',
        },
      ),
    ).toThrow('INVALID_PLAYERS')
  })

  it('Clasifica correctamente las partidas CPU', () => {
    expect(
      getParticipantCategory(createTestMatch()),
    ).toBe('cpu')
  })

  it('Clasifica correctamente las partidas humanas', () => {
    const state = createTestMatch(
      [human, secondHuman],
      {
        ...STANDARD_ENGINE_SETTINGS,
        mode: 'online',
      },
    )

    expect(getParticipantCategory(state)).toBe('human')
  })
})
