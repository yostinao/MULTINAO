import { DurableObject } from 'cloudflare:workers'
import { createRoomState, createRoomSessionResponse } from './room.state'
import { isCreateRoomRequest } from './room.validation'
import { isValidRoomCode } from './room.code'
import { isJoinRoomRequest, joinRoom } from './room.join'
import { advanceRoom, commandRoom, nextRoomAlarm, setPresence, snapshot } from './room.engine'
import type { CpuMatch } from './CpuMatch'
import type { InternalRoomState } from './room.state.types'

export interface ServerEnv {
  BUILD_ROOMS: DurableObjectNamespace<BuildRoom>
  CPU_MATCHES: DurableObjectNamespace<CpuMatch>
  ALLOWED_ORIGINS?: string
}
const KEY = 'room-state'
const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })
const error = (code: string, status = 409) => json({ error: code }, status)
async function read(request: Request): Promise<unknown> {
  try { const text = await request.text(); return text.length <= 4096 ? JSON.parse(text) : null } catch { return null }
}
export class BuildRoom extends DurableObject<ServerEnv> {
  private queue: Promise<unknown> = Promise.resolve()
  private serial<T>(fn: () => Promise<T>): Promise<T> {
    const next = this.queue.then(fn, fn)
    this.queue = next.catch(() => undefined)
    return next
  }
  private load() { return this.ctx.storage.get<InternalRoomState>(KEY) }
  private player(ws: WebSocket): string | undefined { return ws.deserializeAttachment()?.playerId }
  private active(id: string, except?: WebSocket) { return this.ctx.getWebSockets().some(ws => ws !== except && ws.readyState === 1 && this.player(ws) === id) }
  private async save(state: InternalRoomState, notify = true) {
    if (state.status === 'closed') {
      this.broadcast(state)
      await this.ctx.storage.deleteAll()
      await this.ctx.storage.deleteAlarm()
      return
    }
    // Persist before notifying clients; alarms are independent of browser polling.
    await this.ctx.storage.put(KEY, state)
    const socketDeadlines = this.ctx.getWebSockets().filter(ws => ws.readyState === 1).map(ws => Number(ws.deserializeAttachment()?.lastSeenAt ?? Date.now()) + 20000)
    const next = Math.min(nextRoomAlarm(state) ?? Infinity, ...socketDeadlines)
    if (!Number.isFinite(next)) await this.ctx.storage.deleteAlarm()
    else await this.ctx.storage.setAlarm(Math.max(Date.now() + 1, next))
    if (notify) this.broadcast(state)
  }
  private broadcast(state: InternalRoomState) {
    for (const ws of this.ctx.getWebSockets()) {
      const id = this.player(ws)
      try {
        if (!id || state.status === 'closed' || !state.sessions.some(s => s.playerId === id)) {
          ws.send(JSON.stringify({ type: 'removed' })); ws.close(1000, 'ROOM_CLOSED'); continue
        }
        ws.send(JSON.stringify({ type: 'snapshot', snapshot: snapshot(state, id, Date.now()) }))
      } catch { /* close handler reconciles presence */ }
    }
  }
  async fetch(request: Request): Promise<Response> {
    const path = new URL(request.url).pathname
    if (path === '/health' && request.method === 'GET') return json({ success: true, service: 'BuildRoom', objectId: this.ctx.id.toString(), status: 'online', storage: 'sqlite' })
    const body = request.method === 'POST' ? await read(request) : null
    return this.serial(async () => {
      const now = Date.now()
      let state = await this.load()
      if (path === '/create' && request.method === 'POST') {
        if (state) { advanceRoom(state, now); if (state.status !== 'closed') return error('ROOM_CODE_ALREADY_USED') }
        const input = body as { code?: unknown; data?: unknown } | null
        if (!input || !isValidRoomCode(input.code) || !isCreateRoomRequest(input.data)) return error('INVALID_REQUEST', 400)
        state = createRoomState(input.code, input.data, now)
        await this.save(state)
        return json(createRoomSessionResponse(state, state.hostId), 201)
      }
      if (!state) return error('ROOM_NOT_FOUND', 404)
      const revision = state.revision
      advanceRoom(state, now)
      if (state.revision !== revision) await this.save(state)
      if (state.status === 'closed') return error('ROOM_NOT_FOUND', 404)
      if (path === '/join' && request.method === 'POST') {
        if (!isJoinRoomRequest(body)) return error('INVALID_REQUEST', 400)
        const result = joinRoom(state, body, now)
        if (!result.success) return error(result.error)
        await this.save(result.state)
        return json(createRoomSessionResponse(result.state, result.playerId), 201)
      }
      // Browser WebSocket authentication uses a subprotocol, not a query-string token.
      const protocol = request.headers.get('Sec-WebSocket-Protocol')?.split(',').map(x => x.trim()).find(x => x.startsWith('multinao.'))
      const token = path === '/socket' ? protocol?.slice(9) : request.headers.get('Authorization')?.match(/^Bearer (\S+)$/)?.[1]
      const session = state.sessions.find(s => s.token === token)
      if (!session) return error('UNAUTHORIZED', 401)
      const id = session.playerId
      if (path === '/socket' && request.method === 'GET') {
        if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket' || !protocol) return error('WEBSOCKET_REQUIRED', 426)
        // Only one connection controls a player's session at a time.
        const pair = new WebSocketPair()
        const [client, server] = Object.values(pair)
        this.ctx.acceptWebSocket(server)
        server.serializeAttachment({ playerId: id, lastSeenAt: now })
        for (const old of this.ctx.getWebSockets()) if (old !== server && this.player(old) === id) old.close(4001, 'REPLACED')
        setPresence(state, id, true, now)
        await this.save(state)
        return new Response(null, { status: 101, webSocket: client, headers: { 'Sec-WebSocket-Protocol': protocol } })
      }
      if (path === '/state' && request.method === 'GET') return json(snapshot(state, id, now))
      if (path === '/command' && request.method === 'POST') {
        const draft = structuredClone(state)
        if (body && typeof body === 'object' && 'type' in body && (body.type === 'start' || body.type === 'rematch') && draft.participants.some(p => p.type === 'human' && !this.active(p.id))) return error('ROOM_NOT_READY')
        try { commandRoom(draft, id, body, now) } catch (e) { return error(e instanceof Error ? e.message : 'INVALID_ACTION') }
        await this.save(draft)
        return draft.sessions.some(s => s.playerId === id) ? json(snapshot(draft, id, now)) : json({ removed: true })
      }
      return error('NOT_FOUND', 404)
    })
  }
  async alarm() {
    await this.serial(async () => {
      const state = await this.load(); if (!state) return
      const now = Date.now()
      for (const ws of this.ctx.getWebSockets()) {
        const attachment = ws.deserializeAttachment() as {playerId: string; lastSeenAt: number} | undefined
        if (attachment && now >= attachment.lastSeenAt + 20000) {
          if (!this.active(attachment.playerId, ws)) setPresence(state, attachment.playerId, false, now)
          try { ws.close(4000, 'HEARTBEAT_TIMEOUT') } catch {}
        }
      }
      // Reconcile sockets lost during runtime restarts. A fresh HTTP-only lobby may
      // still join before the first alarm; actual matches require sockets.
      if (state.status === 'playing') for (const p of state.participants) if (p.type === 'human' && p.connected && !this.active(p.id)) setPresence(state, p.id, false, now)
      advanceRoom(state, now)
      await this.save(state)
    })
  }
  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer) {
    // Commands use authenticated HTTP; the WebSocket carries personalized updates.
    if (message === 'ping') { try { const attachment = ws.deserializeAttachment(); if (attachment) ws.serializeAttachment({ ...attachment, lastSeenAt: Date.now() }); ws.send('pong') } catch {} }
  }
  async webSocketClose(ws: WebSocket, code: number) { try { ws.close(code === 1006 || code === 1005 ? 1000 : code) } catch {} await this.disconnect(ws) }
  async webSocketError(ws: WebSocket) { await this.disconnect(ws) }
  private async disconnect(ws: WebSocket) {
    await this.serial(async () => {
      const id = this.player(ws); if (!id || this.active(id, ws)) return
      const state = await this.load(); if (!state || state.status === 'closed') return
      setPresence(state, id, false, Date.now())
      await this.save(state)
    })
  }
}
