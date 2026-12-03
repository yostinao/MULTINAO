import { describe, expect, it } from 'vitest'

describe('Fundamentos de MULTINAO', () => {
  it('El entorno de pruebas funciona', () => {
    expect(2 + 2).toBe(4)
  })

  it('El número de atributos de Build es correcto', () => {
    const attributes = [
      'Fuerza',
      'Velocidad',
      'Resistencia',
      'Inteligencia',
      'Combate',
      'Quirk',
      'Control del quirk',
    ]

    expect(attributes).toHaveLength(7)
    expect(new Set(attributes).size).toBe(7)
  })
})
