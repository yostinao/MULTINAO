
import { describe, expect, it } from 'vitest'

import {
  secureRandomInteger,
  pickRandomItem,
  MHA_CHARACTER_POOL,
  getUniverseCharacterPool,
  getUsedCharacterIds,
  getAvailableCharacterIds,
  drawCharacter,
  ENGINE_ATTRIBUTES,
  type EngineAssignments,
} from '../../../apps/server/src/features/build'

const universe = 'my-hero-academia'

describe('Generador aleatorio seguro', () => {
  it('Genera números enteros dentro del rango', () => {
    for (let i = 0; i < 1000; i++) {
      const result = secureRandomInteger(100)

      expect(Number.isInteger(result)).toBe(true)
      expect(result).toBeGreaterThanOrEqual(0)
      expect(result).toBeLessThan(100)
    }
  })

  it('Devuelve cero cuando solo existe una opción', () => {
    expect(secureRandomInteger(1)).toBe(0)
  })

  it('Rechaza rangos vacíos', () => {
    expect(() =>
      secureRandomInteger(0),
    ).toThrow('INVALID_RANDOM_RANGE')
  })

  it('Rechaza rangos negativos', () => {
    expect(() =>
      secureRandomInteger(-1),
    ).toThrow('INVALID_RANDOM_RANGE')
  })

  it('Rechaza rangos decimales', () => {
    expect(() =>
      secureRandomInteger(3.5),
    ).toThrow('INVALID_RANDOM_RANGE')
  })

  it('Rechaza rangos demasiado grandes', () => {
    expect(() =>
      secureRandomInteger(2 ** 32 + 1),
    ).toThrow('INVALID_RANDOM_RANGE')
  })

  it('Rechaza valores no finitos', () => {
    expect(() =>
      secureRandomInteger(Infinity),
    ).toThrow('INVALID_RANDOM_RANGE')
  })

  it('Selecciona elementos de una lista', () => {
    const result = pickRandomItem(
      ['a', 'b', 'c'],
    )

    expect(['a', 'b', 'c']).toContain(result)
  })

  it('Devuelve null cuando la lista está vacía', () => {
    expect(pickRandomItem([])).toBeNull()
  })

  it('Permite seleccionar el primer elemento', () => {
    expect(
      pickRandomItem(
        ['a', 'b', 'c'],
        () => 0,
      ),
    ).toBe('a')
  })

  it('Permite seleccionar el último elemento', () => {
    expect(
      pickRandomItem(
        ['a', 'b', 'c'],
        (max) => max - 1,
      ),
    ).toBe('c')
  })

  it('Rechaza índices inválidos', () => {
    expect(() =>
      pickRandomItem(
        ['a', 'b'],
        () => 2,
      ),
    ).toThrow('INVALID_RANDOM_INDEX')
  })
})

describe('Catálogo de la ruleta', () => {
  it('Contiene exactamente 100 personajes', () => {
    expect(
      MHA_CHARACTER_POOL,
    ).toHaveLength(100)
  })

  it('No contiene identificadores duplicados', () => {
    expect(
      new Set(MHA_CHARACTER_POOL).size,
    ).toBe(100)
  })

  it('El catálogo está protegido contra modificaciones', () => {
    expect(
      Object.isFrozen(MHA_CHARACTER_POOL),
    ).toBe(true)
  })

  it('Recupera el catálogo del universo', () => {
    expect(
      getUniverseCharacterPool(universe),
    ).toEqual(MHA_CHARACTER_POOL)
  })

  it('Rechaza universos desconocidos', () => {
    expect(() =>
      getUniverseCharacterPool('unknown'),
    ).toThrow('UNKNOWN_UNIVERSE')
  })

  it('Recupera los personajes utilizados', () => {
    const assignments: EngineAssignments = {
      strength: 'all-might',
      speed: 'hawks',
    }

    const used = getUsedCharacterIds(
      assignments,
    )

    expect(used.size).toBe(2)
    expect(used.has('all-might')).toBe(true)
    expect(used.has('hawks')).toBe(true)
  })

  it('Tiene 100 personajes disponibles inicialmente', () => {
    expect(
      getAvailableCharacterIds(
        MHA_CHARACTER_POOL,
        {},
      ),
    ).toHaveLength(100)
  })

  it('Excluye los personajes asignados', () => {
    const available =
      getAvailableCharacterIds(
        MHA_CHARACTER_POOL,
        {
          strength: 'all-might',
          speed: 'hawks',
        },
      )

    expect(available).toHaveLength(98)
    expect(available).not.toContain('all-might')
    expect(available).not.toContain('hawks')
  })

  it('Excluye el personaje descartado en un reroll', () => {
    const available =
      getAvailableCharacterIds(
        MHA_CHARACTER_POOL,
        {},
        'all-might',
      )

    expect(available).toHaveLength(99)
    expect(available).not.toContain('all-might')
  })

  it('Combina correctamente las exclusiones', () => {
    const available =
      getAvailableCharacterIds(
        MHA_CHARACTER_POOL,
        {
          strength: 'all-might',
        },
        'hawks',
      )

    expect(available).toHaveLength(98)
    expect(available).not.toContain('all-might')
    expect(available).not.toContain('hawks')
  })

  it('Elimina duplicados de conjuntos personalizados', () => {
    expect(
      getAvailableCharacterIds(
        ['all-might', 'hawks', 'hawks'],
        {},
      ),
    ).toEqual(['all-might', 'hawks'])
  })

  it('Devuelve una lista vacía si no hay personajes', () => {
    expect(
      getAvailableCharacterIds(
        ['all-might'],
        {
          strength: 'all-might',
        },
      ),
    ).toEqual([])
  })
})

describe('Selección de personajes', () => {
  it('Selecciona un personaje válido', () => {
    const characterId = drawCharacter(
      universe,
      {},
    )

    expect(MHA_CHARACTER_POOL).toContain(
      characterId,
    )
  })

  it('Completa siete atributos sin repetir personajes', () => {
    const assignments: EngineAssignments = {}

    for (const attribute of ENGINE_ATTRIBUTES) {
      const characterId = drawCharacter(
        universe,
        assignments,
      )

      expect(characterId).not.toBeNull()

      assignments[attribute] = characterId!
    }

    const ids = Object.values(assignments)

    expect(ids).toHaveLength(7)
    expect(new Set(ids).size).toBe(7)
  })

  it('No devuelve el mismo personaje en un reroll', () => {
    const first = drawCharacter(
      universe,
      {},
    )

    const second = drawCharacter(
      universe,
      {},
      first,
    )

    expect(first).not.toBeNull()
    expect(second).not.toBeNull()
    expect(second).not.toBe(first)
  })

  it('Permite que distintos jugadores reciban el mismo personaje', () => {
    const first = drawCharacter(
      universe,
      {},
      null,
      () => 0,
    )

    const second = drawCharacter(
      universe,
      {},
      null,
      () => 0,
    )

    expect(first).not.toBeNull()
    expect(first).toBe(second)
  })

  it('Permite recuperar personajes descartados posteriormente', () => {
    const discarded = MHA_CHARACTER_POOL[0]

    const rerolled = drawCharacter(
      universe,
      {},
      discarded,
      () => 0,
    )

    expect(rerolled).not.toBe(discarded)

    const later = drawCharacter(
      universe,
      {
        strength: rerolled!,
      },
      null,
      () => 0,
    )

    expect(later).toBe(discarded)
  })

  it('Permite controlar la selección durante las pruebas', () => {
    const result = drawCharacter(
      universe,
      {},
      null,
      (max) => max - 1,
    )

    expect(result).toBe(
      MHA_CHARACTER_POOL[
        MHA_CHARACTER_POOL.length - 1
      ],
    )
  })
})
