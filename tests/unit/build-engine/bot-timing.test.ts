
import { describe, expect, it } from 'vitest'

import {
  createCpuSession,
  refreshSession,
  executeSessionAction,
} from '../../../apps/server/src/features/build'

import {
  BOT_REACTION_TIMES,
  getBotReactionTime,
} from '../../../apps/server/src/features/build/ai/bot.timing'

describe('Tiempos de reacción de CPU', () => {
  it.each([
    'easy',
    'normal',
    'hard',
  ] as const)(
    'Respeta los límites de la CPU %s',
    (difficulty) => {
      const range =
        BOT_REACTION_TIMES[difficulty]

      expect(
        getBotReactionTime(
          difficulty,
          () => 0,
        ),
      ).toBe(range.min)

      expect(
        getBotReactionTime(
          difficulty,
          (max) => max - 1,
        ),
      ).toBe(range.max)
    },
  )

  it.each([
    'easy',
    'normal',
    'hard',
  ] as const)(
    'La CPU %s espera antes de seleccionar',
    (difficulty) => {
      const session = createCpuSession({
        username: 'Jugador',
        difficulty,
      }, 1000, false)

      const range =
        BOT_REACTION_TIMES[difficulty]

      const before = refreshSession(
        session,
        1000 + range.min - 1,
      )

      expect(
        before.players.find(
          (player) => player.type === 'bot',
        )?.roundCompleted,
      ).toBe(false)

      const after = refreshSession(
        session,
        1000 + range.max,
      )

      expect(
        after.players.find(
          (player) => player.type === 'bot',
        )?.roundCompleted,
      ).toBe(true)
    },
  )

  it('No bloquea la selección humana', () => {
    const session = createCpuSession({
      username: 'Jugador',
      difficulty: 'normal',
    }, 1000, false)

    const human = session.state.players.find(
      (player) =>
        player.id === session.playerId,
    )!

    const snapshot = executeSessionAction(
      session,
      {
        type: 'assign-character',
        attribute: 'strength',
        characterId: human.currentCharacterId!,
        roundNumber: 1,
      },
      1100,
    )

    expect(snapshot.round?.number).toBe(1)

    expect(
      snapshot.players.find(
        (player) =>
          player.id === session.playerId,
      )?.roundCompleted,
    ).toBe(true)
  })

  it('Avanza cuando la CPU termina de decidir', () => {
    const session = createCpuSession({
      username: 'Jugador',
      difficulty: 'normal',
    }, 1000, false)

    const human = session.state.players.find(
      (player) =>
        player.id === session.playerId,
    )!

    executeSessionAction(
      session,
      {
        type: 'assign-character',
        attribute: 'strength',
        characterId: human.currentCharacterId!,
        roundNumber: 1,
      },
      1100,
    )

    const snapshot = refreshSession(
      session,
      4500,
    )

    expect(snapshot.round?.number).toBe(2)

    expect(
      snapshot.players.every(
        (player) => !player.roundCompleted,
      ),
    ).toBe(true)
  })

  it('No reinicia la espera en cada consulta', () => {
    const session = createCpuSession({
      username: 'Jugador',
      difficulty: 'normal',
    }, 1000, false)

    const readyAt = session.botReadyAt

    refreshSession(session, 1100)
    refreshSession(session, 1200)
    refreshSession(session, 1300)

    expect(session.botReadyAt).toBe(readyAt)
  })
})
