
import { describe, expect, it } from 'vitest'

import {
  ENGINE_ATTRIBUTES,
  ENGINE_ROUNDS,
  STANDARD_ROUND_TIME,
  STANDARD_REROLLS,
  DISCONNECTION_GRACE_SECONDS,
  MIN_CUSTOM_ROUND_TIME,
  MAX_CUSTOM_ROUND_TIME,
  MIN_CUSTOM_REROLLS,
  MAX_CUSTOM_REROLLS,
  MATCH_CAPACITY,
  STANDARD_ENGINE_SETTINGS,
} from '../../../apps/server/src/features/build'

describe('Configuración del motor de Build', () => {
  it('Utiliza exactamente siete atributos', () => {
    expect(ENGINE_ATTRIBUTES).toHaveLength(7)
  })

  it('Los atributos no están duplicados', () => {
    expect(
      new Set(ENGINE_ATTRIBUTES).size,
    ).toBe(7)
  })

  it('Tiene siete rondas', () => {
    expect(ENGINE_ROUNDS).toBe(7)
  })

  it('Tiene 30 segundos por ronda estándar', () => {
    expect(STANDARD_ROUND_TIME).toBe(30)
  })

  it('Tiene dos rerolls estándar', () => {
    expect(STANDARD_REROLLS).toBe(2)
  })

  it('Tiene 15 segundos de margen de desconexión', () => {
    expect(
      DISCONNECTION_GRACE_SECONDS,
    ).toBe(15)
  })

  it('Permite dos jugadores en 1 vs 1', () => {
    expect(MATCH_CAPACITY['1v1']).toBe(2)
  })

  it('Permite tres jugadores en FFA3', () => {
    expect(MATCH_CAPACITY.ffa3).toBe(3)
  })

  it('Permite cuatro jugadores en FFA4', () => {
    expect(MATCH_CAPACITY.ffa4).toBe(4)
  })

  it('Permite cuatro jugadores en 2 vs 2', () => {
    expect(MATCH_CAPACITY['2v2']).toBe(4)
  })

  it('El temporizador personalizado tiene límites válidos', () => {
    expect(MIN_CUSTOM_ROUND_TIME).toBe(15)
    expect(MAX_CUSTOM_ROUND_TIME).toBe(60)
  })

  it('Los rerolls personalizados tienen límites válidos', () => {
    expect(MIN_CUSTOM_REROLLS).toBe(0)
    expect(MAX_CUSTOM_REROLLS).toBe(5)
  })

  it('La configuración estándar es consistente', () => {
    expect(STANDARD_ENGINE_SETTINGS).toEqual({
      universeId: 'my-hero-academia',
      format: '1v1',
      mode: 'cpu',
      rules: 'standard',
      rounds: 7,
      roundTime: 30,
      rerolls: 2,
    })
  })

  it('La configuración estándar está protegida contra modificaciones', () => {
    expect(
      Object.isFrozen(STANDARD_ENGINE_SETTINGS),
    ).toBe(true)
  })
})
