import type { ServerEnv } from '../rooms/BuildRoom'
import { isCreateCpuMatchRequest } from './engine/engine.session'
const error = (code: string, status: number) => Response.json({error:code},{status,headers:{'Cache-Control':'no-store'}})
export async function handlePersistentCpuRequest(request: Request, env: ServerEnv): Promise<Response | null> {
  const path = new URL(request.url).pathname
  if (!path.startsWith('/api/build/')) return null
  const route = path.slice('/api/build'.length)
  if (route === '/cpu' && request.method === 'POST') {
    let input: unknown
    try { const text = await request.text(); input = text.length <= 4096 ? JSON.parse(text) : null } catch { input = null }
    if (!isCreateCpuMatchRequest(input)) return error('INVALID_REQUEST',400)
    return env.CPU_MATCHES.get(env.CPU_MATCHES.newUniqueId()).fetch('https://cpu.internal/cpu',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(input)})
  }
  if (!['/state','/action','/session'].includes(route)) return error('NOT_FOUND',404)
  const token = request.headers.get('Authorization')?.match(/^Bearer ([a-f0-9]{64})\.([a-f0-9-]{36})$/i)
  if (!token) return error('UNAUTHORIZED',401)
  let id: DurableObjectId
  try { id = env.CPU_MATCHES.idFromString(token[1]) } catch { return error('UNAUTHORIZED',401) }
  const headers = new Headers(request.headers); headers.set('Authorization',`Bearer ${token[2]}`)
  return env.CPU_MATCHES.get(id).fetch(new Request(new Request(`https://cpu.internal${route}`, request), { headers }))
}
