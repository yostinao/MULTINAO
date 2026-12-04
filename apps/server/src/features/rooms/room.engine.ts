import { ROOM_CAPACITY, type OnlineRoomSnapshot, type RoomCommand, type PublicBotDifficulty } from '@multinao/shared'
import { createMatchState } from '../build/engine/engine.state'
import { startMatch } from '../build/engine/engine.rounds'
import { applyEngineAction } from '../build/engine/engine.actions'
import { tickEngine } from '../build/engine/engine.timeout'
import { createPublicSnapshot } from '../build/engine/engine.snapshot'
import { isPublicMatchAction } from '../build/engine/engine.session'
import { decideBotAction } from '../build/ai/bot.strategy'
import { getBotReactionTime } from '../build/ai/bot.timing'
import { availableTeam } from './room.join'
import { isValidOnlineRoomSettings } from './room.validation'
import { toPublicRoom, type InternalRoomState } from './room.state.types'

export const GRACE_MS = 15000
export const ROOM_TTL = 60 * 60 * 1000
const difficultyValid = (v: unknown): v is PublicBotDifficulty => v === 'easy' || v === 'normal' || v === 'hard'
const fail = (code: string): never => { throw new Error(code) }
export function touch(state: InternalRoomState, now: number) { state.revision++; state.updatedAt = Math.max(now, state.updatedAt) }
export function snapshot(state: InternalRoomState, playerId: string, now: number): OnlineRoomSnapshot {
  const match = state.match?.players.some(p => p.id === playerId) ? createPublicSnapshot(state.match, playerId, now) : null
  if (match) for (const p of match.players) { p.controlledByBot = state.takeoverIds?.includes(p.id) ?? false; if (p.controlledByBot) p.currentCharacterId = null }
  return { room: toPublicRoom(state), match, serverTime: now }
}
export function removeParticipant(state: InternalRoomState, id: string, now: number) {
  state.participants = state.participants.filter(p => p.id !== id)
  state.sessions = state.sessions.filter(s => s.playerId !== id)
  if (state.hostId === id) state.hostId = state.participants.find(p => p.type === 'human')?.id ?? ''
  if (!state.hostId) state.status = 'closed'
  touch(state, now)
}
export function setPresence(state: InternalRoomState, id: string, connected: boolean, now: number) {
  const p = state.participants.find(p => p.id === id)
  const s = state.sessions.find(s => s.playerId === id)
  if (!p || !s || p.connected === connected) return
  p.connected = connected
  s.disconnectedAt = connected ? null : now
  s.lastSeenAt = now
  const engine = state.match?.players.find(p => p.id === id)
  if (engine) {
    engine.connected = connected
    if (connected && state.match?.round && state.takeoverIds?.includes(id)) {
      (state.reclaimRounds ??= {})[id] = state.match.round.number + 1
    }
  }
  touch(state, now)
}
export function canStart(state: InternalRoomState) {
  const players = state.participants
  return players.length === ROOM_CAPACITY[state.settings.format] && players.filter(p => p.type === 'human').length >= 2 && players.every(p => p.ready && p.connected) && (state.settings.format !== '2v2' || ['A','B'].every(t => players.filter(p => p.team === t).length === 2))
}
function begin(state: InternalRoomState, now: number) {
  if (!canStart(state)) fail('ROOM_NOT_READY')
  const { universeId, format, rules, rounds, roundTime, rerolls } = state.settings
  const match = createMatchState({ id: crypto.randomUUID(), settings: { universeId, format, rules, rounds, roundTime, rerolls, mode: 'online' }, players: state.participants.map(p => ({ id: p.id, username: p.username, type: p.type, team: p.team, difficulty: p.difficulty })), now })
  state.match = startMatch(match, now)
  state.matchId = match.id
  state.status = 'playing'
  state.botTurns = {}
  state.takeoverIds = []
  state.reclaimRounds = {}
}
function reset(state: InternalRoomState) {
  state.status = 'waiting'; state.match = null; state.matchId = null
  state.botTurns = {}; state.takeoverIds = []; state.reclaimRounds = {}
  for (const p of state.participants) p.ready = p.type === 'bot'
}
function syncRound(state: InternalRoomState, now: number) {
  const match = state.match
  if (!match || match.status !== 'playing' || !match.round) return
  const round = match.round.number
  const turns = state.botTurns ??= {}
  for (const id of Object.keys(turns)) if (turns[id].round !== round) delete turns[id]
  for (const p of match.players) {
    if (state.reclaimRounds?.[p.id] && state.reclaimRounds[p.id] <= round && p.connected) {
      state.takeoverIds = (state.takeoverIds ?? []).filter(id => id !== p.id)
      delete state.reclaimRounds[p.id]; delete turns[p.id]
    }
    const bot = p.type === 'bot' || state.takeoverIds?.includes(p.id)
    if (!bot || p.roundCompleted) { delete turns[p.id]; continue }
    if (!turns[p.id]) turns[p.id] = { round, at: Math.min(now + getBotReactionTime(p.difficulty ?? 'normal'), match.round.endsAt - 1) }
  }
}
export function advanceRoom(state: InternalRoomState, now: number) {
  if (state.status === 'closed') return
  if (state.status !== 'playing' && now >= state.updatedAt + ROOM_TTL) { state.status = 'closed'; state.sessions = []; touch(state, now); return }
  if (state.status !== 'playing') {
    for (const s of [...state.sessions]) {
      if (s.disconnectedAt !== null && now >= s.disconnectedAt + GRACE_MS) removeParticipant(state, s.playerId, now)
    }
  }
  if (state.status !== 'playing' || !state.match) return
  // Process all deadlines chronologically, even after a delayed alarm.
  for (let step = 0; step < 64 && state.match.status === 'playing'; step++) {
    syncRound(state, state.match.round!.startedAt)
    const round = state.match.round!
    const due = Object.entries(state.botTurns ?? {}).filter(([, t]) => t.round === round.number && t.at <= now && t.at < round.endsAt).sort((a,b) => a[1].at - b[1].at)[0]
    // A grace deadline cannot retroactively change a round that already expired.
    const lost = state.sessions.filter(s => s.disconnectedAt !== null && !state.takeoverIds?.includes(s.playerId) && s.disconnectedAt + GRACE_MS <= now).sort((a,b) => a.disconnectedAt! - b.disconnectedAt!)[0]
    const lostAt = lost ? lost.disconnectedAt! + GRACE_MS : Infinity
    if (lost && lostAt < round.endsAt && lostAt <= (due?.[1].at ?? Infinity)) {
      (state.takeoverIds ??= []).push(lost.playerId)
      const player = state.match.players.find(p => p.id === lost.playerId)
      if (player) player.abandoned = true
      if (player && !player.roundCompleted) (state.botTurns ??= {})[player.id] = { round: round.number, at: Math.max(round.startedAt, lostAt) }
      touch(state, now)
      continue
    }
    if (due) {
      const [id, turn] = due
      const at = Math.max(round.startedAt, turn.at)
      delete state.botTurns![id]
      for (let i = 0; i <= state.settings.rerolls; i++) {
        const match = state.match
        if (match.status !== 'playing' || match.round?.number !== round.number) break
        const p = match.players.find(p => p.id === id)
        if (!p || p.roundCompleted) break
        const decision = decideBotAction(match, { ...p, type: 'bot', difficulty: p.difficulty ?? 'normal' })
        if (!decision) break
        const result = applyEngineAction(match, { ...decision, playerId: id }, at)
        if (!result.success) break
        state.match = result.state
        touch(state, now)
        if (decision.type === 'assign-character') break
      }
      continue
    }
    if (round.endsAt <= now) { state.match = tickEngine(state.match, round.endsAt); touch(state, now); continue }
    break
  }
  if (state.match.status === 'finished') { state.status = 'finished'; state.botTurns = {}; touch(state, now) }
}
export function nextRoomAlarm(state: InternalRoomState): number | null {
  if (state.status === 'closed') return null
  const times: number[] = []
  if (state.status !== 'playing') times.push(state.updatedAt + ROOM_TTL)
  for (const s of state.sessions) if (s.disconnectedAt !== null && (state.status !== 'playing' || !state.takeoverIds?.includes(s.playerId))) times.push(s.disconnectedAt + GRACE_MS)
  if (state.status === 'playing' && state.match?.round) {
    times.push(state.match.round.endsAt)
    for (const t of Object.values(state.botTurns ?? {})) times.push(t.at)
  }
  return times.length ? Math.min(...times) : null
}
export function commandRoom(state: InternalRoomState, id: string, input: unknown, now: number) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) fail('INVALID_ACTION')
  const c = input as RoomCommand
  const actor = state.participants.find(p => p.id === id && p.type === 'human')
  if (!actor || state.status === 'closed' || !state.sessions.some(s => s.playerId === id)) fail('UNAUTHORIZED')
  const host = state.hostId === id
  if (c.type === 'leave') {
    if (state.status === 'playing') { setPresence(state, id, false, now); state.sessions = state.sessions.filter(s => s.playerId !== id); (state.takeoverIds ??= []).push(id); const p = state.match?.players.find(p => p.id === id); if (p) p.abandoned = true; if (host) state.hostId = state.sessions[0]?.playerId ?? ''; if (!state.hostId) state.status = 'closed' }
    else removeParticipant(state, id, now)
  } else if (c.type === 'action') {
    const match = state.match
    if (state.status !== 'playing' || !match || c.matchId !== match.id || !isPublicMatchAction(c.action)) fail('INVALID_ACTION')
    const p = match!.players.find(p => p.id === id)
    if (!p || state.takeoverIds?.includes(id) || !p.connected) fail('NOT_CONTROLLING_PLAYER')
    if (match!.round?.number !== c.action.roundNumber || p!.currentCharacterId !== c.action.characterId) fail('STALE_ACTION')
    const action = c.action.type === 'reroll' ? { type: 'reroll' as const, playerId: id } : { type: 'assign-character' as const, playerId: id, attribute: c.action.attribute }
    const result = applyEngineAction(match!, action, now)
    if (!result.success) throw new Error(result.error)
    state.match = result.state
  } else if (c.type === 'ready') {
    if (state.status !== 'waiting' || typeof c.ready !== 'boolean') fail('INVALID_ACTION')
    actor!.ready = c.ready
  } else {
    if (!host) fail('HOST_ONLY')
    if (c.type === 'close') { state.status = 'closed'; state.sessions = [] }
    else if (c.type === 'return' || c.type === 'rematch') {
      if (state.status !== 'finished') fail('INVALID_STATE')
      // Permanently departed participants cannot be brought back by a rematch.
      state.participants = state.participants.filter(p => p.type === 'bot' || state.sessions.some(s => s.playerId === p.id))
      if (c.type === 'return') reset(state); else begin(state, now)
    } else {
      if (state.status !== 'waiting') fail('INVALID_STATE')
      if (c.type === 'start') begin(state, now)
      else if (c.type === 'add-bot') {
        if (!difficultyValid(c.difficulty)) fail('INVALID_ACTION')
        if (state.participants.length >= ROOM_CAPACITY[state.settings.format]) fail('ROOM_FULL')
        state.participants.push({ id: crypto.randomUUID(), username: `CPU ${state.participants.filter(p => p.type === 'bot').length + 1}`, type: 'bot', connected: true, ready: true, difficulty: c.difficulty, joinedAt: now, team: availableTeam(state) })
      } else if (c.type === 'remove-bot' || c.type === 'kick') {
        const p = state.participants.find(p => p.id === c.playerId)
        if (!p || p.id === id || (c.type === 'remove-bot' && p.type !== 'bot')) fail('INVALID_ACTION')
        removeParticipant(state, c.playerId, now)
      } else if (c.type === 'difficulty') {
        const p = state.participants.find(p => p.id === c.playerId && p.type === 'bot')
        if (!p || !difficultyValid(c.difficulty)) fail('INVALID_ACTION')
        p!.difficulty = c.difficulty
      } else if (c.type === 'team') {
        const p = state.participants.find(p => p.id === c.playerId)
        if (!p || state.settings.format !== '2v2' || !['A','B'].includes(c.team)) fail('INVALID_ACTION')
        if (p!.team !== c.team && state.participants.filter(p => p.team === c.team).length >= 2) {
          const other = state.participants.find(p => p.team === c.team)
          if (other) other.team = p!.team
        }
        p!.team = c.team
        for (const p of state.participants) if (p.type === 'human') p.ready = false
      } else if (c.type === 'settings') {
        if (!isValidOnlineRoomSettings(c.settings) || ROOM_CAPACITY[c.settings.format] < state.participants.length) fail('INVALID_SETTINGS')
        const { universeId, gameId, format, rules, rounds, roundTime, rerolls } = c.settings
        state.settings = { universeId, gameId, format, rules, rounds, roundTime, rerolls }
        state.participants.forEach((p,i) => { p.team = format === '2v2' ? (i % 2 === 0 ? 'A' : 'B') : undefined; p.ready = p.type === 'bot' })
      } else fail('INVALID_ACTION')
    }
  }
  touch(state, now)
  advanceRoom(state, now)
}
