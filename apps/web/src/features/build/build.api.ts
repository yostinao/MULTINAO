
import type {
  CreateCpuMatchRequest,
  CreateCpuMatchResponse,
  PublicMatchSnapshot,
  PublicMatchAction,
} from '@multinao/shared'

const API_URL =
  import.meta.env.VITE_API_URL ??
  'http://127.0.0.1:8787'

async function request<T>(
  path: string,
  method: string,
  token?: string,
  body?: unknown,
): Promise<T> {
  const headers = new Headers()

  if (body !== undefined) {
    headers.set(
      'Content-Type',
      'application/json',
    )
  }

  if (token) {
    headers.set(
      'Authorization',
      `Bearer ${token}`,
    )
  }

  const response = await fetch(
    `${API_URL}${path}`,
    {
      method,
      headers,

      body: body !== undefined
        ? JSON.stringify(body)
        : undefined,

      cache: 'no-store',
    },
  )

  if (response.status === 204) {
    return undefined as T
  }

  const data = await response.json()

  if (!response.ok) {
    throw new Error(
      data.error ?? 'REQUEST_FAILED',
    )
  }

  return data as T
}

export function createCpuMatch(
  input: CreateCpuMatchRequest,
): Promise<CreateCpuMatchResponse> {
  return request(
    '/api/build/cpu',
    'POST',
    undefined,
    input,
  )
}

export function fetchMatchState(
  token: string,
): Promise<PublicMatchSnapshot> {
  return request(
    '/api/build/state',
    'GET',
    token,
  )
}

export function sendMatchAction(
  token: string,
  action: PublicMatchAction,
): Promise<PublicMatchSnapshot> {
  return request(
    '/api/build/action',
    'POST',
    token,
    action,
  )
}

export function deleteMatchSession(
  token: string,
): Promise<void> {
  return request(
    '/api/build/session',
    'DELETE',
    token,
  )
}
