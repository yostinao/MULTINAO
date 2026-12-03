
import { describe, expect, it } from 'vitest'

import {
  STAT_KEYS,
  isValidStat,
  isValidCharacterStats,
  validateCharacterStats,
} from '../../apps/server/src/data/characters/character-stats.utils'

const validStats = {
  strength: 80,
  speed: 75,
  endurance: 70,
  intelligence: 60,
  combat: 85,
  quirk: 90,
  quirkControl: 95,
}

describe('Validación de estadísticas privadas', () => {
  it('Existen exactamente siete atributos', () => {
    expect(STAT_KEYS).toHaveLength(7)
  })

  it('Acepta estadísticas válidas', () => {
    expect(isValidCharacterStats(validStats)).toBe(true)
  })

  it('Acepta los límites de 0 y 100', () => {
    expect(isValidStat(0)).toBe(true)
    expect(isValidStat(100)).toBe(true)
  })

  it('Rechaza valores negativos', () => {
    expect(isValidStat(-1)).toBe(false)
  })

  it('Rechaza valores superiores a 100', () => {
    expect(isValidStat(101)).toBe(false)
  })

  it('Rechaza valores decimales', () => {
    expect(isValidStat(75.5)).toBe(false)
  })

  it('Rechaza valores no numéricos', () => {
    expect(isValidStat('90')).toBe(false)
    expect(isValidStat(null)).toBe(false)
    expect(isValidStat(undefined)).toBe(false)
  })

  it('Rechaza valores numéricos no finitos', () => {
    expect(isValidStat(NaN)).toBe(false)
    expect(isValidStat(Infinity)).toBe(false)
  })

  it('Rechaza estadísticas incompletas', () => {
    expect(
      isValidCharacterStats({
        strength: 50,
        speed: 60,
      }),
    ).toBe(false)
  })

  it('Rechaza atributos adicionales', () => {
    expect(
      isValidCharacterStats({
        ...validStats,
        luck: 100,
      }),
    ).toBe(false)
  })

  it('Rechaza estadísticas con valores inválidos', () => {
    expect(
      isValidCharacterStats({
        ...validStats,
        strength: 150,
      }),
    ).toBe(false)
  })

  it('Rechaza estructuras inválidas', () => {
    expect(isValidCharacterStats(null)).toBe(false)
    expect(isValidCharacterStats([])).toBe(false)
    expect(isValidCharacterStats('stats')).toBe(false)
  })

  it('Devuelve las estadísticas si son válidas', () => {
    expect(
      validateCharacterStats(validStats),
    ).toEqual(validStats)
  })

  it('Genera un error si las estadísticas son inválidas', () => {
    expect(
      () => validateCharacterStats({}),
    ).toThrow('Invalid character statistics')
  })
})
