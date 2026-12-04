
import {
  handlePersistentCpuRequest,
} from './features/build/cpu.routes'
import { CpuMatch } from './features/rooms/CpuMatch'

import {
  BuildRoom,
  type ServerEnv,
} from './features/rooms/BuildRoom'

import {
  handleRoomRequest,
} from './features/rooms/room.routes'

export { BuildRoom, CpuMatch }

const ALLOWED_ORIGINS = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
]

function createCorsHeaders(
  request: Request,
  env: ServerEnv,
): Headers {
  const origin = request.headers.get('Origin')

  const headers = new Headers({
    'Access-Control-Allow-Methods':
      'GET, POST, DELETE, OPTIONS',

    'Access-Control-Allow-Headers':
      'Content-Type, Authorization',

    'Vary': 'Origin',
  })

  if (
    origin &&
    [...ALLOWED_ORIGINS, ...(env.ALLOWED_ORIGINS ?? '').split(',').map(x => x.trim())].includes(origin)
  ) {
    headers.set(
      'Access-Control-Allow-Origin',
      origin,
    )
  }

  return headers
}

function withCors(
  response: Response,
  corsHeaders: Headers,
): Response {
  const headers = new Headers(
    response.headers,
  )

  corsHeaders.forEach((value, key) => {
    headers.set(key, value)
  })

  return new Response(response.body, {
    status: response.status,
    headers,
  })
}

export default {
  async fetch(
    request: Request,
    env: ServerEnv,
  ): Promise<Response> {
    const url = new URL(request.url)

    const corsHeaders =
      createCorsHeaders(request, env)

    if (
      request.method === 'OPTIONS' &&
      url.pathname.startsWith('/api/')
    ) {
      return new Response(null, {
        status: 204,
        headers: corsHeaders,
      })
    }

    if (url.pathname === '/api/health') {
      return withCors(
        Response.json({
          success: true,
          project: 'MULTINAO',
          version: '0.6.0',
          status: 'online',
          message:
            'Servidor funcionando correctamente',
        }),
        corsHeaders,
      )
    }

    if (
      url.pathname === '/api/rooms/health' &&
      request.method === 'GET'
    ) {
      const roomId =
        env.BUILD_ROOMS.idFromName(
          'health-check',
        )

      const room =
        env.BUILD_ROOMS.get(roomId)

      const response = await room.fetch(
        'https://room.internal/health',
      )

      return withCors(
        response,
        corsHeaders,
      )
    }

    if (request.headers.get('Origin') && !corsHeaders.has('Access-Control-Allow-Origin')) {
      return Response.json({ error: 'ORIGIN_NOT_ALLOWED' }, { status: 403 })
    }

    const roomResponse =
      await handleRoomRequest(
        request,
        env,
      )

    if (roomResponse) {
      if (roomResponse.status === 101) return roomResponse;
      return withCors(
        roomResponse,
        corsHeaders,
      )
    }

    const buildResponse =
      await handlePersistentCpuRequest(request, env)

    if (buildResponse) {
      return withCors(
        buildResponse,
        corsHeaders,
      )
    }

    return withCors(
      Response.json(
        {
          success: false,
          message: 'Ruta no encontrada',
        },
        {
          status: 404,
        },
      ),
      corsHeaders,
    )
  },
}
