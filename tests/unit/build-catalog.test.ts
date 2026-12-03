
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import {
  PREVIEW_CHARACTERS,
  getAvailableCharacters,
  getPreviewCharacter,
} from '../../apps/web/src/features/build/build.preview'

import {
  MHA_CHARACTERS,
} from '../../apps/web/src/features/characters/data'

import {
  BUILD_ATTRIBUTES,
  type BuildAssignments,
} from '../../apps/web/src/features/build/build.types'

describe('Integración del catálogo con Build', () => {
  it('Build utiliza los 100 personajes', () => {
    expect(PREVIEW_CHARACTERS).toHaveLength(100)
  })

  it('Utiliza el catálogo público completo', () => {
    expect(PREVIEW_CHARACTERS).toEqual(
      MHA_CHARACTERS,
    )
  })

  it('Tiene 100 personajes disponibles inicialmente', () => {
    expect(
      getAvailableCharacters({}),
    ).toHaveLength(100)
  })

  it('Permite seleccionar personajes del catálogo', () => {
    const character = getPreviewCharacter({})

    expect(character).not.toBeNull()

    expect(
      MHA_CHARACTERS.some(
        (item) => item.id === character?.id,
      ),
    ).toBe(true)
  })

  it('Excluye personajes previamente asignados', () => {
    const character = PREVIEW_CHARACTERS[0]

    const available = getAvailableCharacters({
      strength: character,
    })

    expect(available).toHaveLength(99)

    expect(
      available.some(
        (item) => item.id === character.id,
      ),
    ).toBe(false)
  })

  it('Excluye el personaje anterior durante un reroll', () => {
    const character = PREVIEW_CHARACTERS[0]

    const available = getAvailableCharacters(
      {},
      character.id,
    )

    expect(available).toHaveLength(99)

    expect(
      available.some(
        (item) => item.id === character.id,
      ),
    ).toBe(false)
  })

  it('Excluye personajes asignados y el personaje actual', () => {
    const first = PREVIEW_CHARACTERS[0]
    const second = PREVIEW_CHARACTERS[1]

    const available = getAvailableCharacters(
      { strength: first },
      second.id,
    )

    expect(available).toHaveLength(98)

    expect(
      available.some(
        (item) =>
          item.id === first.id ||
          item.id === second.id,
      ),
    ).toBe(false)
  })

  it('Permite completar siete atributos sin repetir personajes', () => {
    const assignments: BuildAssignments = {}

    for (const attribute of BUILD_ATTRIBUTES) {
      const character =
        getPreviewCharacter(assignments)

      expect(character).not.toBeNull()

      assignments[attribute] = character!
    }

    const ids = Object.values(assignments).map(
      (character) => character.id,
    )

    expect(ids).toHaveLength(7)
    expect(new Set(ids).size).toBe(7)
  })

  it('Puede seleccionar el primer personaje disponible', () => {
    const random = vi.spyOn(Math, 'random')
      .mockReturnValue(0)

    try {
      expect(
        getPreviewCharacter({})?.id,
      ).toBe(PREVIEW_CHARACTERS[0].id)
    } finally {
      random.mockRestore()
    }
  })

  it('Puede seleccionar el último personaje disponible', () => {
    const random = vi.spyOn(Math, 'random')
      .mockReturnValue(0.999999)

    try {
      expect(
        getPreviewCharacter({})?.id,
      ).toBe(
        PREVIEW_CHARACTERS[
          PREVIEW_CHARACTERS.length - 1
        ].id,
      )
    } finally {
      random.mockRestore()
    }
  })

  it('No expone estadísticas privadas', () => {
    for (const character of PREVIEW_CHARACTERS) {
      expect(character).not.toHaveProperty('stats')

      expect(character).not.toHaveProperty(
        'evaluationNotes',
      )
    }
  })
})
