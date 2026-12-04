import { handleBuildRequest } from './features/build/build.routes'

export default {
  async fetch(request: Request): Promise<Response> {
    const origin = request.headers.get('Origin')

const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
]

const corsHeaders = new Headers({
  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Vary': 'Origin',
})

if (origin && allowedOrigins.includes(origin)) {
  corsHeaders.set(
    'Access-Control-Allow-Origin',
    origin,
  )
}

if (
  request.method === 'OPTIONS' &&
  new URL(request.url).pathname.startsWith('/api/build/')
) {
  return new Response(null, {
    status: 204,
    headers: corsHeaders,
  })
}

const buildResponse = await handleBuildRequest(request)

if (buildResponse) {
  const headers = new Headers(buildResponse.headers)

  corsHeaders.forEach((value, key) => {
    headers.set(key, value)
  })

  return new Response(buildResponse.body, {
    status: buildResponse.status,
    headers,
  })
}
    const url = new URL(request.url)

    if (url.pathname === '/api/health') {
      return Response.json({
        success: true,
        project: 'MULTINAO',
        version: '0.1.0',
        status: 'online',
        message: 'Servidor funcionando correctamente'
      })
    }

    return Response.json(
      {
        success: false,
        message: 'Ruta no encontrada'
      },
      {
        status: 404
      }
    )
  }
}
