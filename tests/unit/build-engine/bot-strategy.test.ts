
import { describe, expect, it } from 'vitest'

import {
  createMatchState,
  startMatch,
  decideBotAction,
  createCpuSession,
  executeSessionAction,
  refreshSession,
  ENGINE_ATTRIBUTES,
  STANDARD_ENGINE_SETTINGS,
  MHA_CHARACTER_POOL,
  type BotDifficulty,
  type EngineAssignments,
} from '../../../apps/server/src/features/build'

function createBot(
  difficulty: BotDifficulty,
  characterId = 'all-might',
) {
  const state = startMatch(
    createMatchState({
      id: 'ai-test',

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
          difficulty,
        },
      ],

      now: 1000,
    }),
    2000,
    () => 0,
  )

  const bot = state.players[1]

  bot.currentCharacterId = characterId

  return { state, bot }
}

describe('Inteligencia artificial de Build', () => {
  it('La CPU fácil puede elegir aleatoriamente', () => {
    const { state, bot } = createBot('easy')

    const decision = decideBotAction(
      state,
      bot,
      (max) => max - 1,
    )

    expect(decision).toEqual({
      type: 'assign-character',
      attribute: 'quirkControl',
    })
  })

  it('La CPU fácil puede utilizar rerolls', () => {
    const { state, bot } = createBot('easy')

    expect(
      decideBotAction(state, bot, () => 0),
    ).toEqual({
      type: 'reroll',
    })
  })

  it('La CPU fácil respeta el límite de rerolls', () => {
    const { state, bot } = createBot('easy')

    bot.remainingRerolls = 0

    expect(
      decideBotAction(state, bot, () => 0)?.type,
    ).toBe('assign-character')
  })

  it('No procesa jugadores humanos', () => {
    const { state } = createBot('normal')

    expect(
      decideBotAction(state, state.players[0]),
    ).toBeNull()
  })

  it('No procesa una ronda completada', () => {
    const { state, bot } = createBot('hard')

    bot.roundCompleted = true

    expect(
      decideBotAction(state, bot),
    ).toBeNull()
  })

  it('No actúa sin un personaje disponible', () => {
    const { state, bot } = createBot('normal')

    bot.currentCharacterId = null

    expect(
      decideBotAction(state, bot),
    ).toBeNull()
  })

  it.each([
    'easy',
    'normal',
    'hard',
  ] as const)(
    'La CPU %s respeta los atributos ocupados',
    (difficulty) => {
      const { state, bot } = createBot(difficulty)

      bot.remainingRerolls = 0

      bot.assignments = {
        strength: 'hawks',
        speed: 'endeavor',
        endurance: 'mirko',
      }

      const decision =
        decideBotAction(state, bot, () => 0)

      expect(decision?.type)
        .toBe('assign-character')

      if (decision?.type === 'assign-character') {
        expect([
          'intelligence',
          'combat',
          'quirk',
          'quirkControl',
        ]).toContain(decision.attribute)
      }
    },
  )

  it.each([
    'easy',
    'normal',
    'hard',
  ] as const)(
    'La CPU %s completa el último atributo',
    (difficulty) => {
      const { state, bot } = createBot(difficulty)

      bot.remainingRerolls = 0

      bot.assignments = Object.fromEntries(
        ENGINE_ATTRIBUTES
          .slice(0, 6)
          .map((attribute, index) => [
            attribute,
            `previous-${index}`,
          ]),
      ) as EngineAssignments

      expect(
        decideBotAction(state, bot),
      ).toEqual({
        type: 'assign-character',
        attribute: 'quirkControl',
      })
    },
  )

  it('La CPU normal evalúa todo el catálogo', () => {
    for (const characterId of MHA_CHARACTER_POOL) {
      const { state, bot } = createBot(
        'normal',
        characterId,
      )

      expect(
        decideBotAction(state, bot),
      ).not.toBeNull()
    }
  })

  it('La CPU difícil evalúa todo el catálogo', () => {
    for (const characterId of MHA_CHARACTER_POOL) {
      const { state, bot } = createBot(
        'hard',
        characterId,
      )

      expect(
        decideBotAction(state, bot),
      ).not.toBeNull()
    }
  })

  it('La estrategia no modifica el estado original', () => {
    const { state, bot } = createBot('hard')

    const previous = JSON.stringify(state)

    decideBotAction(state, bot)

    expect(JSON.stringify(state)).toBe(previous)
  })

  it('La CPU difícil decide sin consultar la Build rival', () => {
    const { state, bot } = createBot('hard')

    const before = decideBotAction(state, bot)

    state.players[0].assignments = {
      strength: 'izuku-midoriya',
      speed: 'hawks',
    }

    const after = decideBotAction(state, bot)

    expect(after).toEqual(before)
  })
})

describe('Partidas completas contra CPU', () => {
  it.each([
    'easy',
    'normal',
    'hard',
  ] as const)(
    'Completa una partida contra CPU %s',
    (difficulty) => {
      const session = createCpuSession({
        username: 'Jugador',
        difficulty,
      }, 1000)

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
            characterId: human.currentCharacterId!,
            roundNumber: i + 1,
          },
          2000 + i * 1000,
        )
      }

      const snapshot =
        refreshSession(session, 9000)

      expect(snapshot.status).toBe('finished')
      expect(snapshot.result).not.toBeNull()

      const bot = session.state.players.find(
        (player) => player.type === 'bot',
      )!

      expect(
        Object.keys(bot.assignments),
      ).toHaveLength(7)

      expect(
        new Set(
          Object.values(bot.assignments),
        ).size,
      ).toBe(7)

      expect(
        bot.remainingRerolls,
      ).toBeGreaterThanOrEqual(0)

      expect(
        bot.remainingRerolls,
      ).toBeLessThanOrEqual(2)
    },
  )
})
