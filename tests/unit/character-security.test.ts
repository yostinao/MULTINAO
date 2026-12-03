
import { describe, expect, it } from 'vitest'

import {
  toPublicCharacter,
  toPublicBuildResult,
  containsPrivateCharacterData,
  assertPublicCharacterData,
} from '../../apps/server/src/data/characters/character-security'

import {
  MHA_CHARACTERS,
  getCharacterById,
} from '../../apps/web/src/features/characters/data'

import {
  getCharacterEvaluation,
} from '../../apps/server/src/data/characters/my-hero-academia'

import type {
  PublicBuildResult,
} from '@multinao/shared'

describe('Protección de datos privados', () => {
  it('El catálogo público no contiene estadísticas privadas', () => {
    expect(
      containsPrivateCharacterData(MHA_CHARACTERS),
    ).toBe(false)
  })

  it('Detecta un objeto de estadísticas privadas', () => {
    expect(
      containsPrivateCharacterData({
        stats: {
          strength: 100,
          speed: 95,
        },
      }),
    ).toBe(true)
  })

  it('Detecta justificaciones privadas', () => {
    expect(
      containsPrivateCharacterData({
        evaluationNotes: {
          strength: 'Private note',
        },
      }),
    ).toBe(true)
  })

  it('Detecta estadísticas en objetos anidados', () => {
    expect(
      containsPrivateCharacterData({
        match: {
          players: [
            {
              character: {
                stats: {
                  combat: 99,
                },
              },
            },
          ],
        },
      }),
    ).toBe(true)
  })

  it('Detecta campos privados sin importar mayúsculas', () => {
    expect(
      containsPrivateCharacterData({
        STATS: {},
      }),
    ).toBe(true)
  })

  it('Permite nombres públicos de atributos', () => {
    expect(
      containsPrivateCharacterData({
        attribute: 'strength',
        winnerIds: ['player-1'],
      }),
    ).toBe(false)
  })

  it('Permite las puntuaciones competitivas', () => {
    expect(
      containsPrivateCharacterData({
        points: 5,
        position: 1,
        attributesWon: 5,
      }),
    ).toBe(false)
  })

  it('Rechaza datos privados antes de enviarlos', () => {
    expect(() =>
      assertPublicCharacterData({
        stats: {
          strength: 100,
        },
      }),
    ).toThrow(
      'Private character data detected',
    )
  })

  it('Permite datos públicos válidos', () => {
    expect(() =>
      assertPublicCharacterData(MHA_CHARACTERS),
    ).not.toThrow()
  })

  it('Elimina estadísticas y justificaciones de personajes', () => {
    const publicData =
      getCharacterById('all-might')!

    const evaluation =
      getCharacterEvaluation('all-might')!

    const character = {
      publicData,
      stats: evaluation.stats,
      evaluationNotes: evaluation.evaluationNotes,
    }

    const result = toPublicCharacter(character)

    expect(result).toEqual(publicData)

    expect(
      containsPrivateCharacterData(result),
    ).toBe(false)
  })

  it('No modifica el catálogo público original', () => {
    const publicData =
      getCharacterById('all-might')!

    const evaluation =
      getCharacterEvaluation('all-might')!

    const result = toPublicCharacter({
      publicData,
      stats: evaluation.stats,
      evaluationNotes: evaluation.evaluationNotes,
    })

    result.aliases.push('Modified')

    expect(publicData.aliases).not.toContain(
      'Modified',
    )
  })

  it('Elimina campos privados de resultados', () => {
    const result = {
      matchId: 'test-match',

      players: [
        {
          playerId: 'player-1',
          username: 'Jugador',
          position: 1,
          points: 5,
          attributesWon: 5,
          rawScore: 650,
        },
      ],

      attributes: [
        {
          attribute: 'strength',
          winnerIds: ['player-1'],
          internalValue: 100,
        },
      ],

      winnerIds: ['player-1'],

      stats: {
        strength: 100,
      },
    }

    const publicResult = toPublicBuildResult(
      result as PublicBuildResult,
    )

    expect(
      containsPrivateCharacterData(publicResult),
    ).toBe(false)

    expect(publicResult.players[0].points).toBe(5)

    expect(publicResult).not.toHaveProperty('stats')

    expect(
      publicResult.players[0],
    ).not.toHaveProperty('rawScore')

    expect(
      publicResult.attributes[0],
    ).not.toHaveProperty('internalValue')
  })
})
