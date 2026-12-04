import type { ServerEnv } from './BuildRoom'
import { generateRoomCode, isValidRoomCode, normalizeRoomCode } from './room.code'
import { isCreateRoomRequest } from './room.validation'
import { isJoinRoomRequest } from './room.join'
const json = (data: unknown, status: number) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })
async function read(request: Request): Promise<unknown> { try { const text = await request.text(); return text.length <= 4096 ? JSON.parse(text) : null } catch { return null } }
function post(data: unknown): RequestInit { return { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) } }
export async function handleRoomRequest(request: Request, env: ServerEnv): Promise<Response | null> {
  const path = new URL(request.url).pathname
  if (!path.startsWith('/api/rooms/')) return null
  const stub = (code: string) => env.BUILD_ROOMS.get(env.BUILD_ROOMS.idFromName(code))
  if (path === '/api/rooms/create' && request.method === 'POST') {
    const input = await read(request)
    if (!isCreateRoomRequest(input)) return json({ error: 'INVALID_REQUEST' }, 400)
    for (let i = 0; i < 10; i++) {
      const code = generateRoomCode()
      const response = await stub(code).fetch('https://room.internal/create', post({ code, data: input }))
      if (response.status !== 409) return response
    }
    return json({ error: 'ROOM_CREATION_FAILED' }, 503)
  }
  if (path === '/api/rooms/join' && request.method === 'POST') {
    const input = await read(request)
    if (!isJoinRoomRequest(input)) return json({ error: 'INVALID_REQUEST' }, 400)
    return stub(normalizeRoomCode(input.code)).fetch('https://room.internal/join', post(input))
  }
  const match = /^\/api\/rooms\/([^/]+)\/(state|command|socket)$/.exec(path)
  if (!match || !isValidRoomCode(match[1])) return json({ error: 'NOT_FOUND' }, 404)
  const [, code, action] = match
  if ((action === 'command' ? 'POST' : 'GET') !== request.method) return json({ error: 'METHOD_NOT_ALLOWED' }, 405)
  return stub(code).fetch(new Request(`https://room.internal/${action}`, request))
}
