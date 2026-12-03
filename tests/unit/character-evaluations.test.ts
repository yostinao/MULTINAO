
import { describe, expect, it } from 'vitest'

import {
  MHA_EVALUATIONS,
  EVALUATION_COUNT,
  hasCharacterEvaluation,
  getCharacterEvaluation,
  getCharacterStats,
  getCharacterEvaluationNotes,
  requireCharacterStats,
} from '../../apps/server/src/data/characters/my-hero-academia'

import {
  CLASS_1A_EVALUATIONS,
} from '../../apps/server/src/data/characters/my-hero-academia/class-1a.stats'

import {
  OTHER_STUDENT_EVALUATIONS,
} from '../../apps/server/src/data/characters/my-hero-academia/other-students.stats'

import {
  PRO_HERO_EVALUATIONS,
} from '../../apps/server/src/data/characters/my-hero-academia/pro-heroes.stats'

import {
  VILLAIN_EVALUATIONS,
} from '../../apps/server/src/data/characters/my-hero-academia/villains.stats'

import {
  INDEPENDENT_EVALUATIONS,
  OTHER_CHARACTER_EVALUATIONS,
} from '../../apps/server/src/data/characters/my-hero-academia/others.stats'

import {
  isValidCharacterStats,
  STAT_KEYS,
} from '../../apps/server/src/data/characters/character-stats.utils'

import {
  MHA_CHARACTERS,
  STUDENTS,
  PRO_HEROES,
  VILLAINS,
  INDEPENDENTS,
  OTHERS,
} from '../../apps/web/src/features/characters/data'

describe('Catálogo privado de My Hero Academia', () => {
  it('Contiene 20 estudiantes de la clase 1-A', () => {
    expect(CLASS_1A_EVALUATIONS).toHaveLength(20)
  })

  it('Contiene 13 estudiantes adicionales', () => {
    expect(OTHER_STUDENT_EVALUATIONS).toHaveLength(13)
  })

  it('Contiene 37 héroes profesionales', () => {
    expect(PRO_HERO_EVALUATIONS).toHaveLength(37)
  })

  it('Contiene 23 villanos', () => {
    expect(VILLAIN_EVALUATIONS).toHaveLength(23)
  })

  it('Contiene 3 independientes', () => {
    expect(INDEPENDENT_EVALUATIONS).toHaveLength(3)
  })

  it('Contiene 4 personajes adicionales', () => {
    expect(OTHER_CHARACTER_EVALUATIONS).toHaveLength(4)
  })

  it('Contiene exactamente 100 personajes', () => {
    expect(MHA_EVALUATIONS).toHaveLength(100)
    expect(EVALUATION_COUNT).toBe(100)
  })

  it('No contiene identificadores duplicados', () => {
    const ids = MHA_EVALUATIONS.map(
      (character) => character.id,
    )

    expect(new Set(ids).size).toBe(ids.length)
  })

  it('Contiene exactamente 700 puntuaciones válidas', () => {
    let total = 0

    for (const character of MHA_EVALUATIONS) {
      expect(
        isValidCharacterStats(character.stats),
      ).toBe(true)

      total += Object.keys(character.stats).length
    }

    expect(total).toBe(700)
  })

  it('Contiene exactamente 700 justificaciones', () => {
    let total = 0

    for (const character of MHA_EVALUATIONS) {
      expect(
        Object.keys(character.evaluationNotes),
      ).toHaveLength(7)

      for (const key of STAT_KEYS) {
        expect(
          character.evaluationNotes[key].trim().length,
        ).toBeGreaterThan(0)

        total += 1
      }
    }

    expect(total).toBe(700)
  })

  it('Coincide exactamente con el catálogo público', () => {
    const privateIds = MHA_EVALUATIONS
      .map((character) => character.id)
      .sort()

    const publicIds = MHA_CHARACTERS
      .map((character) => character.id)
      .sort()

    expect(privateIds).toEqual(publicIds)
  })

  it('Los estudiantes coinciden con el catálogo público', () => {
    const privateIds = [
      ...CLASS_1A_EVALUATIONS,
      ...OTHER_STUDENT_EVALUATIONS,
    ].map((character) => character.id).sort()

    const publicIds = STUDENTS
      .map((character) => character.id)
      .sort()

    expect(privateIds).toEqual(publicIds)
  })

  it('Los héroes coinciden con el catálogo público', () => {
    expect(
      PRO_HERO_EVALUATIONS
        .map((character) => character.id)
        .sort(),
    ).toEqual(
      PRO_HEROES
        .map((character) => character.id)
        .sort(),
    )
  })

  it('Los villanos coinciden con el catálogo público', () => {
    expect(
      VILLAIN_EVALUATIONS
        .map((character) => character.id)
        .sort(),
    ).toEqual(
      VILLAINS
        .map((character) => character.id)
        .sort(),
    )
  })

  it('Los independientes coinciden con el catálogo público', () => {
    expect(
      INDEPENDENT_EVALUATIONS
        .map((character) => character.id)
        .sort(),
    ).toEqual(
      INDEPENDENTS
        .map((character) => character.id)
        .sort(),
    )
  })

  it('Los otros personajes coinciden con el catálogo público', () => {
    expect(
      OTHER_CHARACTER_EVALUATIONS
        .map((character) => character.id)
        .sort(),
    ).toEqual(
      OTHERS
        .map((character) => character.id)
        .sort(),
    )
  })

  it('Permite comprobar si existe una evaluación', () => {
    expect(
      hasCharacterEvaluation('all-might'),
    ).toBe(true)

    expect(
      hasCharacterEvaluation('inexistente'),
    ).toBe(false)
  })

  it('Permite recuperar estadísticas por identificador', () => {
    expect(
      getCharacterStats('all-might')?.strength,
    ).toBe(100)
  })

  it('Permite recuperar una evaluación completa', () => {
    const evaluation =
      getCharacterEvaluation('izuku-midoriya')

    expect(evaluation?.id).toBe('izuku-midoriya')
    expect(evaluation?.stats.speed).toBe(100)
    expect(evaluation?.evaluationNotes).toBeDefined()
  })

  it('Permite recuperar las justificaciones', () => {
    const notes =
      getCharacterEvaluationNotes('nezu')

    expect(notes?.intelligence).toBeTruthy()
  })

  it('Devuelve undefined cuando un personaje no existe', () => {
    expect(
      getCharacterStats('inexistente'),
    ).toBeUndefined()

    expect(
      getCharacterEvaluation('inexistente'),
    ).toBeUndefined()

    expect(
      getCharacterEvaluationNotes('inexistente'),
    ).toBeUndefined()
  })

  it('Require devuelve estadísticas válidas', () => {
    expect(
      isValidCharacterStats(
        requireCharacterStats('eri'),
      ),
    ).toBe(true)
  })

  it('Require genera un error si el personaje no existe', () => {
    expect(
      () => requireCharacterStats('inexistente'),
    ).toThrow('Character statistics not found')
  })

  it('Modificar estadísticas recuperadas no altera el catálogo', () => {
    const stats = requireCharacterStats('all-might')
    const original = stats.strength

    stats.strength = 0

    expect(
      requireCharacterStats('all-might').strength,
    ).toBe(original)
  })

  it('Modificar justificaciones recuperadas no altera el catálogo', () => {
    const evaluation =
      getCharacterEvaluation('all-might')!

    const original =
      evaluation.evaluationNotes.strength

    evaluation.evaluationNotes.strength = 'Modified'

    expect(
      getCharacterEvaluationNotes('all-might')?.strength,
    ).toBe(original)
  })
})
