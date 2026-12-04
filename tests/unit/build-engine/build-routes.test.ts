
import { describe, expect, it } from 'vitest'

import {
  handleBuildRequest,
} from '../../../apps/server/src/features/build/build.routes'

import type {
  CreateCpuMatchResponse,
  PublicMatchSnapshot,
} from '@multinao/shared'

const base = 'http://localhost:8787'

async function createSession() {
  const response = await handleBuildRequest(
    new Request(`${base}/api/build/cpu`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: 'Jugador',
        difficulty: 'normal',
      }),
    }),
    1000,
  )

  expect(response?.status).toBe(201)

  return (await response!.json()) as CreateCpuMatchResponse
}

function headers(token: string) {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }
}

describe('API HTTP de Build', () => {
  it('Crea una sesión válida', async () => {
    const session = await createSession()

    expect(session.sessionToken).toBeTruthy()
    expect(session.match.status).toBe('playing')
    expect(session.match.round?.number).toBe(1)
  })

  it('Rechaza peticiones sin token', async () => {
    const response = await handleBuildRequest(
      new Request(`${base}/api/build/state`),
      1000,
    )

    expect(response?.status).toBe(401)
  })

  it('Rechaza tokens incorrectos', async () => {
    const response = await handleBuildRequest(
      new Request(`${base}/api/build/state`, {
        headers: headers('invalid-token'),
      }),
      1000,
    )

    expect(response?.status).toBe(401)
  })

  it('Rechaza configuraciones inválidas', async () => {
    const response = await handleBuildRequest(
      new Request(`${base}/api/build/cpu`, {
        method: 'POST',
        body: JSON.stringify({
          username: '',
          difficulty: 'unknown',
        }),
      }),
      1000,
    )

    expect(response?.status).toBe(400)
  })

  it('Recupera el estado de una partida', async () => {
    const session = await createSession()

    const response = await handleBuildRequest(
      new Request(`${base}/api/build/state`, {
        headers: headers(session.sessionToken),
      }),
      2000,
    )

    const snapshot = (await response!.json()) as PublicMatchSnapshot

    expect(response?.status).toBe(200)
    expect(snapshot.id).toBe(session.match.id)
  })

  it('Procesa una asignación real', async () => {
    const session = await createSession()

    const player = session.match.players.find(
      (item) => item.id === session.playerId,
    )!

    const response = await handleBuildRequest(
      new Request(`${base}/api/build/action`, {
        method: 'POST',
        headers: headers(session.sessionToken),

        body: JSON.stringify({
          type: 'assign-character',
          attribute: 'strength',
          roundNumber: 1,
          characterId: player.currentCharacterId,
        }),
      }),
      2000,
    )

    const snapshot = (await response!.json()) as PublicMatchSnapshot

    expect(response?.status).toBe(200)
    expect(snapshot.round?.number).toBe(2)
  })

  it('Procesa la expiración del temporizador', async () => {
    const session = await createSession()

    const response = await handleBuildRequest(
      new Request(`${base}/api/build/state`, {
        headers: headers(session.sessionToken),
      }),
      31000,
    )

    const snapshot = (await response!.json()) as PublicMatchSnapshot

    expect(snapshot.round?.number).toBe(2)
  })

  it('Permite eliminar sesiones', async () => {
    const session = await createSession()

    const response = await handleBuildRequest(
      new Request(`${base}/api/build/session`, {
        method: 'DELETE',
        headers: headers(session.sessionToken),
      }),
      2000,
    )

    expect(response?.status).toBe(204)

    const stateResponse = await handleBuildRequest(
      new Request(`${base}/api/build/state`, {
        headers: headers(session.sessionToken),
      }),
      2000,
    )

    expect(stateResponse?.status).toBe(401)
  })

  it('No intercepta rutas ajenas a Build', async () => {
    const response = await handleBuildRequest(
      new Request(`${base}/api/health`),
    )

    expect(response).toBeNull()
  })

  it('No transmite puntuaciones privadas', async () => {
    const session = await createSession()
    const serialized = JSON.stringify(session)

    expect(serialized).not.toContain('"stats"')
    expect(serialized).not.toContain('"evaluationNotes"')
    expect(serialized).not.toContain('"rawScore"')
  })
})
