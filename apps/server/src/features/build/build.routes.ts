
import {
  createCpuSession,
  createSessionResponse,
  executeSessionAction,
  refreshSession,
  isCreateCpuMatchRequest,
  isPublicMatchAction,
  type BuildSession,
} from './engine/engine.session'

interface StoredSession {
  session: BuildSession
  lastAccess: number
}

const sessions = new Map<string, StoredSession>()

const SESSION_TTL = 30 * 60 * 1000
const MAX_SESSIONS = 100

function json(
  data: unknown,
  status = 200,
): Response {
  return Response.json(data, {
    status,
    headers: {
      'Cache-Control': 'no-store',
    },
  })
}

function pruneSessions(now: number): void {
  for (const [token, entry] of sessions) {
    if (now - entry.lastAccess >= SESSION_TTL) {
      sessions.delete(token)
    }
  }
}

function authenticate(
  request: Request,
  now: number,
): StoredSession | undefined {
  const authorization =
    request.headers.get('Authorization')

  if (!authorization?.startsWith('Bearer ')) {
    return undefined
  }

  const token = authorization.slice(7)
  const entry = sessions.get(token)

  if (!entry) return undefined

  entry.lastAccess = now

  return entry
}

async function readBody(
  request: Request,
): Promise<unknown> {
  try {
    const text = await request.text()

    if (text.length > 4096) {
      return null
    }

    return JSON.parse(text)
  } catch {
    return null
  }
}

export async function handleBuildRequest(
  request: Request,
  now = Date.now(),
): Promise<Response | null> {
  const url = new URL(request.url)

  if (!url.pathname.startsWith('/api/build/')) {
    return null
  }

  pruneSessions(now)

  if (
    url.pathname === '/api/build/cpu' &&
    request.method === 'POST'
  ) {
    const input = await readBody(request)

    if (!isCreateCpuMatchRequest(input)) {
      return json(
        { error: 'INVALID_REQUEST' },
        400,
      )
    }

    if (sessions.size >= MAX_SESSIONS) {
      return json(
        { error: 'SESSION_LIMIT_REACHED' },
        503,
      )
    }

    const session = createCpuSession(
      input,
      now,
    )

    sessions.set(session.token, {
      session,
      lastAccess: now,
    })

    return json(
      createSessionResponse(session, now),
      201,
    )
  }

  const entry = authenticate(request, now)

  if (!entry) {
    return json(
      { error: 'UNAUTHORIZED' },
      401,
    )
  }

  if (
    url.pathname === '/api/build/state' &&
    request.method === 'GET'
  ) {
    return json(
      refreshSession(entry.session, now),
    )
  }

  if (
    url.pathname === '/api/build/action' &&
    request.method === 'POST'
  ) {
    const action = await readBody(request)

    if (!isPublicMatchAction(action)) {
      return json(
        { error: 'INVALID_ACTION' },
        400,
      )
    }

    try {
      const snapshot = executeSessionAction(
        entry.session,
        action,
        now,
      )

      return json(snapshot)
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'UNKNOWN_ERROR'

      const knownErrors = [
        'STALE_ROUND',
        'STALE_CHARACTER',
        'ROUND_EXPIRED',
        'MATCH_NOT_PLAYING',
        'ROUND_ALREADY_COMPLETED',
        'ATTRIBUTE_ALREADY_ASSIGNED',
        'NO_REROLLS_AVAILABLE',
        'NO_CHARACTER_AVAILABLE',
        'CHARACTER_ALREADY_USED',
        'INVALID_ATTRIBUTE',
      ]

      if (!knownErrors.includes(message)) {
        throw error
      }

      return json(
        { error: message },
        409,
      )
    }
  }

  if (
    url.pathname === '/api/build/session' &&
    request.method === 'DELETE'
  ) {
    sessions.delete(entry.session.token)

    return new Response(null, {
      status: 204,
    })
  }

  return json(
    { error: 'NOT_FOUND' },
    404,
  )
}
