
import { describe, expect, it } from 'vitest'

import {
  DEFAULT_ONLINE_ROOM_SETTINGS,
  ROOM_CODE_CHARACTERS,
} from '@multinao/shared'

import {
  generateRoomCode,
  normalizeRoomCode,
  isValidRoomCode,
} from '../../../apps/server/src/features/rooms/room.code'

import {
  isCreateRoomRequest,
} from '../../../apps/server/src/features/rooms/room.validation'

import {
  createRoomState,
  createRoomSessionResponse,
} from '../../../apps/server/src/features/rooms/room.state'

import {
  toPublicRoom,
} from '../../../apps/server/src/features/rooms/room.state.types'

function createInput() {
  return {
    username: 'Jugador',
    settings: {
      ...DEFAULT_ONLINE_ROOM_SETTINGS,
    },
  }
}

describe('Códigos de salas', () => {
  it('Genera códigos de seis caracteres', () => {
    expect(generateRoomCode()).toHaveLength(6)
  })

  it('Genera únicamente caracteres permitidos', () => {
    for (let i = 0; i < 100; i++) {
      expect(
        isValidRoomCode(generateRoomCode()),
      ).toBe(true)
    }
  })

  it('Permite controlar la aleatoriedad', () => {
    expect(
      generateRoomCode(() => 0),
    ).toBe(ROOM_CODE_CHARACTERS[0].repeat(6))
  })

  it('Normaliza códigos en minúsculas', () => {
    expect(
      normalizeRoomCode(' abc234 '),
    ).toBe('ABC234')
  })

  it('Rechaza códigos inválidos', () => {
    for (const code of [
      '',
      'ABC',
      'ABCDEFG',
      '000000',
      '111111',
      'OOOOOO',
      'IIIIII',
      null,
    ]) {
      expect(isValidRoomCode(code)).toBe(false)
    }
  })
})

describe('Validación de solicitudes', () => {
  it('Acepta una solicitud válida', () => {
    expect(
      isCreateRoomRequest(createInput()),
    ).toBe(true)
  })

  it('Rechaza nombres vacíos', () => {
    expect(
      isCreateRoomRequest({
        ...createInput(),
        username: '   ',
      }),
    ).toBe(false)
  })

  it('Rechaza nombres demasiado largos', () => {
    expect(
      isCreateRoomRequest({
        ...createInput(),
        username: 'a'.repeat(25),
      }),
    ).toBe(false)
  })

  it('Rechaza configuraciones inválidas', () => {
    const input = createInput()

    expect(
      isCreateRoomRequest({
        ...input,
        settings: {
          ...input.settings,
          rounds: 10,
        },
      }),
    ).toBe(false)
  })

  it('Rechaza solicitudes malformadas', () => {
    for (const input of [
      null,
      undefined,
      [],
      {},
      { username: 'Jugador' },
    ]) {
      expect(
        isCreateRoomRequest(input),
      ).toBe(false)
    }
  })
})

describe('Creación de salas', () => {
  it('Crea una sala en espera', () => {
    const state = createRoomState(
      'ABC234',
      createInput(),
      1000,
    )

    expect(state.code).toBe('ABC234')
    expect(state.status).toBe('waiting')
    expect(state.revision).toBe(1)
  })

  it('Crea un anfitrión humano', () => {
    const state = createRoomState(
      'ABC234',
      createInput(),
    )

    expect(state.participants).toHaveLength(1)

    const host = state.participants[0]

    expect(host.id).toBe(state.hostId)
    expect(host.type).toBe('human')
    expect(host.connected).toBe(true)
  })

  it('Genera una sesión privada', () => {
    const state = createRoomState(
      'ABC234',
      createInput(),
    )

    expect(state.sessions).toHaveLength(1)

    expect(
      state.sessions[0].playerId,
    ).toBe(state.hostId)

    expect(
      state.sessions[0].token.length,
    ).toBeGreaterThan(20)
  })

  it('No inicia automáticamente la partida', () => {
    const state = createRoomState(
      'ABC234',
      createInput(),
    )

    expect(state.match).toBeNull()
    expect(state.matchId).toBeNull()
  })

  it('Asigna el equipo inicial en 2v2', () => {
    const input = createInput()

    const state = createRoomState(
      'ABC234',
      {
        ...input,
        settings: {
          ...input.settings,
          format: '2v2',
        },
      },
    )

    expect(
      state.participants[0].team,
    ).toBe('A')
  })

  it('Rechaza códigos inválidos', () => {
    expect(() =>
      createRoomState(
        '000000',
        createInput(),
      ),
    ).toThrow('INVALID_ROOM_CODE')
  })

  it('No expone las sesiones privadas', () => {
    const state = createRoomState(
      'ABC234',
      createInput(),
    )

    const room = toPublicRoom(state)

    expect(room).not.toHaveProperty('sessions')
    expect(room).not.toHaveProperty('match')

    expect(
      JSON.stringify(room),
    ).not.toContain(
      state.sessions[0].token,
    )
  })

  it('Devuelve el token al anfitrión', () => {
    const state = createRoomState(
      'ABC234',
      createInput(),
    )

    const response =
      createRoomSessionResponse(
        state,
        state.hostId,
      )

    expect(response.playerId).toBe(state.hostId)

    expect(response.sessionToken).toBe(
      state.sessions[0].token,
    )

    expect(response.room.code).toBe('ABC234')
  })
})
