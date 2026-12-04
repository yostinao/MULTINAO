import { DurableObject } from 'cloudflare:workers'
import { createCpuSession, createSessionResponse, executeSessionAction, refreshSession, isCreateCpuMatchRequest, isPublicMatchAction, type BuildSession } from '../build/engine/engine.session'
import type { ServerEnv } from './BuildRoom'

const KEY = 'cpu-session'
const TTL = 30 * 60 * 1000
interface Stored { session: BuildSession; touchedAt: number }
const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })
export class CpuMatch extends DurableObject<ServerEnv> {
  private queue: Promise<unknown> = Promise.resolve()
  private serial<T>(fn: () => Promise<T>): Promise<T> { const next = this.queue.then(fn,fn); this.queue = next.catch(() => undefined); return next }
  private async save(entry: Stored) {
    await this.ctx.storage.put(KEY, entry)
    const { session, touchedAt } = entry
    const next = Math.min(touchedAt + TTL, session.state.round?.endsAt ?? Infinity, session.botReadyAt ?? Infinity)
    await this.ctx.storage.setAlarm(Math.max(Date.now() + 1, next))
  }
  async fetch(request: Request): Promise<Response> {
    const path = new URL(request.url).pathname
    let input: unknown
    if (request.method === 'POST') { try { const text = await request.text(); input = text.length <= 4096 ? JSON.parse(text) : null } catch { input = null } }
    return this.serial(async () => {
      const now = Date.now()
      const existing = await this.ctx.storage.get<Stored>(KEY)
      if (path === '/cpu' && request.method === 'POST') {
        if (existing) return json({ error: 'INVALID_STATE' }, 409)
        if (!isCreateCpuMatchRequest(input)) return json({ error: 'INVALID_REQUEST' }, 400)
        const session = createCpuSession(input, now, false)
        const response = createSessionResponse(session, now)
        await this.save({ session, touchedAt: now })
        return json({ ...response, sessionToken: `${this.ctx.id.toString()}.${session.token}` }, 201)
      }
      if (!existing || now >= existing.touchedAt + TTL || request.headers.get('Authorization') !== `Bearer ${existing.session.token}`) return json({ error: 'UNAUTHORIZED' }, 401)
      if (path === '/session' && request.method === 'DELETE') { await this.ctx.storage.deleteAll(); await this.ctx.storage.deleteAlarm(); return new Response(null,{status:204}) }
      const entry = existing; entry.touchedAt = now
      if (path === '/state' && request.method === 'GET') { const response = refreshSession(entry.session, now); await this.save(entry); return json(response) }
      if (path === '/action' && request.method === 'POST') {
        if (!isPublicMatchAction(input)) return json({error:'INVALID_ACTION'},400)
        try { const response = executeSessionAction(entry.session, input, now); await this.save(entry); return json(response) }
        catch(e) { await this.save(entry); return json({error:e instanceof Error ? e.message : 'INVALID_ACTION'},409) }
      }
      return json({error:'NOT_FOUND'},404)
    })
  }
  async alarm() { await this.serial(async () => { const entry = await this.ctx.storage.get<Stored>(KEY); if (!entry) return; const now = Date.now(); if (now >= entry.touchedAt + TTL) { await this.ctx.storage.deleteAll(); await this.ctx.storage.deleteAlarm(); return } refreshSession(entry.session, now); await this.save(entry) }) }
}
