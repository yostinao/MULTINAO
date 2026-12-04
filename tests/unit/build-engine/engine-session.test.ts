
import { describe, expect, it } from 'vitest'

import {
  createCpuSession,
  createSessionResponse,
  executeSessionAction,
  refreshSession,
  isCreateCpuMatchRequest,
  isPublicMatchAction,
  ENGINE_ATTRIBUTES,
} from '../../../apps/server/src/features/build'

function createSession() {
  return createCpuSession({
    username: 'Jugador',
    difficulty: 'normal',
  }, 1000)
}

describe('Sesiones de Build', () => {
  it('Crea una partida contra CPU', () => {
    const session = createSession()

    expect(session.state.status).toBe('playing')
    expect(session.state.players).toHaveLength(2)
    expect(session.state.round?.number).toBe(1)
  })

  it('Genera un token de sesión', () => {
    expect(createSession().token.length)
      .toBeGreaterThan(20)
  })

  it('Devuelve únicamente el personaje actual del jugador', () => {
    const session = createSession()
    const snapshot = refreshSession(session, 1000)

    const human = snapshot.players.find(
      (player) => player.id === session.playerId,
    )

    const bot = snapshot.players.find(
      (player) => player.type === 'bot',
    )

    expect(human?.currentCharacterId).toBeTruthy()
    expect(bot?.currentCharacterId).toBeNull()
  })

  it('La CPU provisional completa su selección', () => {
    const session = createSession()

    const bot = session.state.players.find(
      (player) => player.type === 'bot',
    )

    expect(bot?.roundCompleted).toBe(true)
  })

  it('Avanza cuando el humano selecciona', () => {
    const session = createSession()

    const human = session.state.players.find(
      (player) => player.id === session.playerId,
    )!

    const snapshot = executeSessionAction(
      session,
      {
        type: 'assign-character',
        attribute: 'strength',
        roundNumber: 1,
        characterId: human.currentCharacterId!,
      },
      2000,
    )

    expect(snapshot.round?.number).toBe(2)
  })

  it('Permite realizar rerolls', () => {
    const session = createSession()

    const human = session.state.players.find(
      (player) => player.id === session.playerId,
    )!

    const previous = human.currentCharacterId!

    const snapshot = executeSessionAction(
      session,
      {
        type: 'reroll',
        roundNumber: 1,
        characterId: previous,
      },
      2000,
    )

    const updated = snapshot.players.find(
      (player) => player.id === session.playerId,
    )

    expect(updated?.currentCharacterId)
      .not.toBe(previous)

    expect(updated?.remainingRerolls).toBe(1)
  })

  it('Rechaza acciones de rondas incorrectas', () => {
    const session = createSession()

    expect(() =>
      executeSessionAction(
        session,
        {
          type: 'reroll',
          roundNumber: 2,
          characterId: 'all-might',
        },
        2000,
      ),
    ).toThrow('STALE_ROUND')
  })

  it('Rechaza personajes desactualizados', () => {
    const session = createSession()

    expect(() =>
      executeSessionAction(
        session,
        {
          type: 'reroll',
          roundNumber: 1,
          characterId: 'unknown',
        },
        2000,
      ),
    ).toThrow('STALE_CHARACTER')
  })

  it('Procesa la expiración de una ronda', () => {
    const session = createSession()

    const snapshot = refreshSession(
      session,
      31000,
    )

    expect(snapshot.round?.number).toBe(2)
  })

  it('Completa una partida real de siete rondas', () => {
    const session = createSession()

    for (
      let i = 0;
      i < ENGINE_ATTRIBUTES.length;
      i++
    ) {
      const human = session.state.players.find(
        (player) =>
          player.id === session.playerId,
      )!

      executeSessionAction(
        session,
        {
          type: 'assign-character',
          attribute: ENGINE_ATTRIBUTES[i],
          roundNumber: i + 1,
          characterId: human.currentCharacterId!,
        },
        2000 + i * 1000,
      )
    }

    const snapshot = refreshSession(
      session,
      9000,
    )

    expect(snapshot.status).toBe('finished')
    expect(snapshot.result).not.toBeNull()
    expect(snapshot.result?.attributes)
      .toHaveLength(7)

    expect(snapshot.outcome).not.toBeNull()

    for (const player of snapshot.players) {
      expect(Object.keys(player.assignments))
        .toHaveLength(7)

      expect(
        new Set(Object.values(player.assignments))
          .size,
      ).toBe(7)
    }
  })

  it('No incluye estadísticas privadas en la respuesta', () => {
    const response = createSessionResponse(
      createSession(),
      1000,
    )

    const json = JSON.stringify(response)

    expect(json).not.toContain('"stats"')
    expect(json).not.toContain('"evaluationNotes"')
    expect(json).not.toContain('"rawScore"')
    expect(json).not.toContain('"value"')
  })

  it('Rechaza nombres vacíos', () => {
    expect(
      isCreateCpuMatchRequest({
        username: '',
        difficulty: 'normal',
      }),
    ).toBe(false)
  })

  it('Rechaza dificultades desconocidas', () => {
    expect(
      isCreateCpuMatchRequest({
        username: 'Jugador',
        difficulty: 'impossible',
      }),
    ).toBe(false)
  })

  it('Rechaza acciones malformadas', () => {
    expect(
      isPublicMatchAction(null),
    ).toBe(false)

    expect(
      isPublicMatchAction({
        type: 'reroll',
      }),
    ).toBe(false)
  })
})
