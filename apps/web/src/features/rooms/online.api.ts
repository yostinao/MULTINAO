import type { CreateRoomRequest, JoinRoomRequest, RoomSessionResponse, OnlineRoomSnapshot, RoomCommand } from '@multinao/shared'
export const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')
export interface RoomCredentials { playerId: string; sessionToken: string }
const key = (code: string) => `multinao.room.${code}`
export function readCredentials(code: string): RoomCredentials | null {
  try { const v = JSON.parse(sessionStorage.getItem(key(code)) ?? 'null'); return v && typeof v.playerId === 'string' && typeof v.sessionToken === 'string' ? v : null } catch { return null }
}
export function saveCredentials(session: RoomSessionResponse) { sessionStorage.setItem(key(session.room.code), JSON.stringify({ playerId: session.playerId, sessionToken: session.sessionToken })) }
export function clearCredentials(code: string) { sessionStorage.removeItem(key(code)) }
export async function roomRequest<T>(path: string, method = 'GET', token?: string, body?: unknown): Promise<T> {
  const headers = new Headers()
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (body !== undefined) headers.set('Content-Type','application/json')
  const response = await fetch(`${API_BASE}/api/rooms/${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), cache: 'no-store' })
  if (!response.ok) { const error = await response.json().catch(() => ({})); throw new Error(error.error ?? `HTTP_${response.status}`) }
  return response.json()
}
export const createOnlineRoom = (input: CreateRoomRequest) => roomRequest<RoomSessionResponse>('create','POST',undefined,input)
export const joinOnlineRoom = (input: JoinRoomRequest) => roomRequest<RoomSessionResponse>('join','POST',undefined,input)
export const getOnlineRoom = (code: string, token: string) => roomRequest<OnlineRoomSnapshot>(`${code}/state`,'GET',token)
export const sendRoomCommand = (code: string, token: string, command: RoomCommand) => roomRequest<OnlineRoomSnapshot | { removed: true }>(`${code}/command`,'POST',token,command)
export function roomSocket(code: string, token: string) {
  const url = new URL(`${API_BASE}/api/rooms/${code}/socket`, window.location.href)
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:'
  return new WebSocket(url, `multinao.${token}`)
}
export const roomError = (e: unknown) => ({ INVALID_REQUEST:'Solicitud inválida.', ROOM_NOT_FOUND:'La sala no existe o expiró.', ROOM_FULL:'La sala está llena.', ROOM_NOT_WAITING:'La sala ya está en partida.', ROOM_NOT_READY:'Todos deben estar conectados y listos; se necesitan al menos dos humanos.', UNAUTHORIZED:'La sesión ya no es válida.', HOST_ONLY:'Solo el anfitrión puede hacer esto.', STALE_ACTION:'La ronda o el personaje cambió.', NOT_CONTROLLING_PLAYER:'Recuperarás el control en la próxima ronda.', INVALID_SETTINGS:'Configuración inválida o capacidad insuficiente.' } as Record<string,string>)[e instanceof Error ? e.message : ''] ?? (e instanceof Error ? e.message : 'Error de conexión')
