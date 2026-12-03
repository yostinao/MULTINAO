
import { describe, expect, it } from 'vitest'

import {
  MHA_CHARACTERS,
  CHARACTER_COUNT,
  getCharacterById,
  getCharactersByCategory,
  searchCharacters,
} from '../../apps/web/src/features/characters/data'

describe('Catálogo de My Hero Academia', () => {
  it('Contiene exactamente 100 personajes', () => {
    expect(CHARACTER_COUNT).toBe(100)
  })

  it('Todos los identificadores son únicos', () => {
    const ids = MHA_CHARACTERS.map(
      (character) => character.id,
    )

    expect(new Set(ids).size).toBe(ids.length)
  })

  it('Todos los nombres son únicos', () => {
    const names = MHA_CHARACTERS.map(
      (character) => character.name.toLowerCase(),
    )

    expect(new Set(names).size).toBe(names.length)
  })

  it('Contiene 33 estudiantes', () => {
    expect(
      getCharactersByCategory('student'),
    ).toHaveLength(33)
  })

  it('Contiene 37 héroes profesionales', () => {
    expect(
      getCharactersByCategory('pro-hero'),
    ).toHaveLength(37)
  })

  it('Contiene 23 villanos', () => {
    expect(
      getCharactersByCategory('villain'),
    ).toHaveLength(23)
  })

  it('Contiene 3 independientes', () => {
    expect(
      getCharactersByCategory('independent'),
    ).toHaveLength(3)
  })

  it('Contiene 4 personajes de otras categorías', () => {
    expect(
      getCharactersByCategory('other'),
    ).toHaveLength(4)
  })

  it('Todos pertenecen a My Hero Academia', () => {
    expect(
      MHA_CHARACTERS.every(
        (character) =>
          character.universeId === 'my-hero-academia',
      ),
    ).toBe(true)
  })

  it('Todos tienen nombres y quirks registrados', () => {
    for (const character of MHA_CHARACTERS) {
      expect(character.name.trim().length).toBeGreaterThan(0)
      expect(character.quirks.length).toBeGreaterThan(0)

      for (const quirk of character.quirks) {
        expect(quirk.trim().length).toBeGreaterThan(0)
      }
    }
  })

  it('Los identificadores utilizan un formato válido', () => {
    for (const character of MHA_CHARACTERS) {
      expect(character.id).toMatch(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      )
    }
  })

  it('Todos tienen rutas de imágenes correctas', () => {
    for (const character of MHA_CHARACTERS) {
      const base =
        `/images/characters/my-hero-academia/${character.id}`

      expect(character.portrait).toBe(
        `${base}/portrait.webp`,
      )

      expect(character.render).toBe(
        `${base}/render.webp`,
      )
    }
  })

  it('Permite obtener personajes por identificador', () => {
    expect(
      getCharacterById('all-might')?.name,
    ).toBe('All Might')
  })

  it('Devuelve undefined para identificadores inexistentes', () => {
    expect(
      getCharacterById('personaje-inexistente'),
    ).toBeUndefined()
  })

  it('Permite buscar personajes por nombre', () => {
    expect(
      searchCharacters('Midoriya').some(
        (character) =>
          character.id === 'izuku-midoriya',
      ),
    ).toBe(true)
  })

  it('Permite buscar personajes por alias', () => {
    expect(
      searchCharacters('DEKU').some(
        (character) =>
          character.id === 'izuku-midoriya',
      ),
    ).toBe(true)
  })

  it('Permite buscar personajes por quirk', () => {
    expect(
      searchCharacters('Explosion').some(
        (character) =>
          character.id === 'katsuki-bakugo',
      ),
    ).toBe(true)
  })

  it('Devuelve todo el catálogo con una búsqueda vacía', () => {
    expect(searchCharacters('')).toHaveLength(100)
  })

  it('No devuelve resultados para búsquedas inexistentes', () => {
    expect(
      searchCharacters('zzzz-inexistente'),
    ).toHaveLength(0)
  })

  it('El catálogo público no contiene estadísticas privadas', () => {
    for (const character of MHA_CHARACTERS) {
      expect(Object.keys(character).sort()).toEqual([
        'aliases',
        'category',
        'id',
        'name',
        'portrait',
        'quirks',
        'render',
        'universeId',
      ])
    }
  })
})
