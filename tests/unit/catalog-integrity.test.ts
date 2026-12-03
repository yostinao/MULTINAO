
import { describe, expect, it } from 'vitest'

import {
  CHARACTER_CATEGORIES,
  BUILD_ATTRIBUTE_KEYS,
} from '@multinao/shared'

import {
  MHA_CHARACTERS,
  getCharacterById,
} from '../../apps/web/src/features/characters/data'

import {
  PREVIEW_CHARACTERS,
  getAvailableCharacters,
} from '../../apps/web/src/features/build/build.preview'

import {
  BUILD_ATTRIBUTES,
} from '../../apps/web/src/features/build/build.types'

import {
  MHA_EVALUATIONS,
  requireCharacterStats,
} from '../../apps/server/src/data/characters/my-hero-academia'

import {
  STAT_KEYS,
  isValidCharacterStats,
} from '../../apps/server/src/data/characters/character-stats.utils'

import {
  assertPublicCharacterData,
} from '../../apps/server/src/data/characters/character-security'

describe('Integridad global del catálogo', () => {
  it('Los tres catálogos tienen 100 personajes', () => {
    expect(MHA_CHARACTERS).toHaveLength(100)
    expect(MHA_EVALUATIONS).toHaveLength(100)
    expect(PREVIEW_CHARACTERS).toHaveLength(100)
  })

  it('Los atributos coinciden en todos los módulos', () => {
    expect(BUILD_ATTRIBUTES).toEqual(
      BUILD_ATTRIBUTE_KEYS,
    )

    expect(STAT_KEYS).toEqual(
      BUILD_ATTRIBUTE_KEYS,
    )
  })

  it('Los identificadores coinciden en los tres catálogos', () => {
    const publicIds = MHA_CHARACTERS
      .map((character) => character.id)
      .sort()

    const privateIds = MHA_EVALUATIONS
      .map((character) => character.id)
      .sort()

    const buildIds = PREVIEW_CHARACTERS
      .map((character) => character.id)
      .sort()

    expect(privateIds).toEqual(publicIds)
    expect(buildIds).toEqual(publicIds)
  })

  it('Todos los personajes tienen identificadores válidos', () => {
    for (const character of MHA_CHARACTERS) {
      expect(character.id).toMatch(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      )
    }
  })

  it('Todos los personajes pertenecen al universo correcto', () => {
    for (const character of MHA_CHARACTERS) {
      expect(character.universeId).toBe(
        'my-hero-academia',
      )
    }
  })

  it('Todas las categorías son válidas', () => {
    for (const character of MHA_CHARACTERS) {
      expect(CHARACTER_CATEGORIES).toContain(
        character.category,
      )
    }
  })

  it('La distribución de personajes es correcta', () => {
    const expected = {
      student: 33,
      'pro-hero': 37,
      villain: 23,
      independent: 3,
      other: 4,
    }

    for (const category of CHARACTER_CATEGORIES) {
      const count = MHA_CHARACTERS.filter(
        (character) => character.category === category,
      ).length

      expect(count).toBe(expected[category])
    }
  })

  it('Todos los personajes tienen nombres y quirks', () => {
    for (const character of MHA_CHARACTERS) {
      expect(character.name.trim()).not.toBe('')
      expect(character.quirks.length).toBeGreaterThan(0)

      for (const quirk of character.quirks) {
        expect(quirk.trim()).not.toBe('')
      }
    }
  })

  it('Las rutas de imágenes son consistentes', () => {
    for (const character of MHA_CHARACTERS) {
      const directory =
        `/images/characters/my-hero-academia/${character.id}`

      expect(character.portrait).toBe(
        `${directory}/portrait.webp`,
      )

      expect(character.render).toBe(
        `${directory}/render.webp`,
      )
    }
  })

  it('Todos los personajes pueden recuperarse por ID', () => {
    for (const character of MHA_CHARACTERS) {
      expect(
        getCharacterById(character.id),
      ).toEqual(character)
    }
  })

  it('Todos los personajes tienen estadísticas privadas válidas', () => {
    for (const character of MHA_CHARACTERS) {
      const stats = requireCharacterStats(
        character.id,
      )

      expect(
        isValidCharacterStats(stats),
      ).toBe(true)
    }
  })

  it('Todos los atributos tienen variedad de puntuaciones', () => {
    for (const attribute of STAT_KEYS) {
      const scores = MHA_EVALUATIONS.map(
        (character) => character.stats[attribute],
      )

      expect(
        new Set(scores).size,
      ).toBeGreaterThan(1)
    }
  })

  it('El catálogo público no contiene datos privados', () => {
    expect(() =>
      assertPublicCharacterData(MHA_CHARACTERS),
    ).not.toThrow()
  })

  it('La ruleta no contiene datos privados', () => {
    expect(() =>
      assertPublicCharacterData(PREVIEW_CHARACTERS),
    ).not.toThrow()
  })

  it('Todos los personajes están disponibles inicialmente', () => {
    expect(
      getAvailableCharacters({}),
    ).toHaveLength(100)
  })
})
