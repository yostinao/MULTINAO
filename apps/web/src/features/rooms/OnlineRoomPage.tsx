import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ROOM_CAPACITY, type OnlineRoomSnapshot, type RoomCommand, type OnlineRoomSettings, type PublicBotDifficulty, type PublicMatchPlayer, type RoomServerMessage } from '@multinao/shared'
import { Button, Card, Badge } from '../../components/ui'
import { getCharacterById } from '../characters/data'
import { BUILD_ATTRIBUTES, type BuildAttribute, type PlayerBuildData } from '../build/build.types'
import BuildArena from '../build/BuildArena'
import CharacterRoulette from '../build/CharacterRoulette'
import RoundTimer from '../build/RoundTimer'
import ResultsPodium from '../build/ResultsPodium'
import ResultsComparison from '../build/ResultsComparison'
import type { BuildResult } from '../build/results.types'
import { FORMAT_LABELS, DIFFICULTY_LABELS } from './room.types'
import { readCredentials, saveCredentials, clearCredentials, joinOnlineRoom, getOnlineRoom, sendRoomCommand, roomSocket, roomError } from './online.api'

function playerData(p: PublicMatchPlayer, id: string): PlayerBuildData {
  const assignments: PlayerBuildData['assignments'] = {}
  for (const attr of BUILD_ATTRIBUTES) { const character = p.assignments[attr] && getCharacterById(p.assignments[attr]!); if (character) assignments[attr] = character }
  return { id: p.id, name: p.username, isLocal: p.id === id, isBot: p.type === 'bot', team: p.team, assignments }
}
export default function OnlineRoomPage({ code }: { code: string }) {
  const navigate = useNavigate()
  const [credentials, setCredentials] = useState(() => readCredentials(code))
  const [data, setData] = useState<OnlineRoomSnapshot | null>(null)
  const [connected, setConnected] = useState(false)
  const [username, setUsername] = useState('Invitado')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [remaining, setRemaining] = useState(0)
  const pending = useRef(false)
  const receivedAt = useRef(0)
  const latest = useRef<OnlineRoomSnapshot | null>(null)
  function update(next: OnlineRoomSnapshot) {
    const old = latest.current
    if (old && (next.room.revision < old.room.revision || (next.room.revision === old.room.revision && next.serverTime < old.serverTime))) return
    latest.current = next; receivedAt.current = Date.now(); setData(next)
  }
  function removed() { clearCredentials(code); setCredentials(null); setData(null); latest.current = null; setConnected(false); setError('La sesión terminó o fuiste retirado de la sala.') }
  useEffect(() => {
    if (!credentials) return
    let stopped = false; let ws: WebSocket | undefined; let retry: number | undefined; let lastPong = Date.now()
    const token = credentials.sessionToken
    function connect() {
      if (stopped) return
      ws = roomSocket(code, token)
      ws.onopen = () => { if (!stopped) { lastPong = Date.now(); setConnected(true); setError('') } }
      ws.onmessage = event => {
        if (stopped) return
        if (event.data === 'pong') { lastPong = Date.now(); return }
        try { const message = JSON.parse(event.data) as RoomServerMessage; if (message.type === 'snapshot') update(message.snapshot); else if (message.type === 'removed') removed() } catch { /* Ignore malformed frame */ }
      }
      ws.onclose = event => {
        if (stopped) return
        setConnected(false)
        if (event.code === 4001) { removed(); return }
        void getOnlineRoom(code, token).then(next => { if (!stopped) update(next) }).catch(e => { if (!stopped && ['UNAUTHORIZED','ROOM_NOT_FOUND'].includes(e.message)) removed() })
        retry = window.setTimeout(connect, 1000)
      }
    }
    void getOnlineRoom(code, token).then(next => { if (!stopped) update(next) }).catch(e => { if (!stopped) { setError(roomError(e)); if (['UNAUTHORIZED','ROOM_NOT_FOUND'].includes(e.message)) removed() } })
    connect()
    const heartbeat = window.setInterval(() => { if (ws?.readyState === WebSocket.OPEN) { if (Date.now() - lastPong > 15000) ws.close(4000, 'HEARTBEAT_TIMEOUT'); else ws.send('ping') } }, 5000)
    return () => { stopped = true; window.clearTimeout(retry); window.clearInterval(heartbeat); ws?.close() }
  }, [code, credentials])
  useEffect(() => {
    if (!data?.match?.round) { setRemaining(0); return }
    const tick = () => setRemaining(Math.max(0, Math.ceil((data.match!.round!.endsAt - data.serverTime - (Date.now() - receivedAt.current)) / 1000)))
    tick(); const timer = window.setInterval(tick, 100); return () => window.clearInterval(timer)
  }, [data])
  async function join() {
    if (pending.current) return; pending.current = true; setBusy(true); setError('')
    try { const result = await joinOnlineRoom({ code, username }); saveCredentials(result); setCredentials({ playerId: result.playerId, sessionToken: result.sessionToken }); update({ room: result.room, match: null, serverTime: Date.now() }) }
    catch(e) { setError(roomError(e)) } finally { pending.current = false; setBusy(false) }
  }
  async function send(command: RoomCommand) {
    if (!credentials || pending.current) return; pending.current = true; setBusy(true); setError('')
    try { const result = await sendRoomCommand(code, credentials.sessionToken, command); if ('removed' in result) { removed(); navigate('/') } else update(result) }
    catch(e) { setError(roomError(e)) } finally { pending.current = false; setBusy(false) }
  }
  const room = data?.room; const match = data?.match; const id = credentials?.playerId ?? ''; const host = room?.hostId === id
  const me = room?.participants.find(p => p.id === id)
  const locked = busy || !connected
  const status = <div className="flex flex-wrap items-center gap-3"><Badge variant={connected ? 'success' : 'warning'}>{connected ? 'Conectado' : 'Reconectando…'}</Badge>{error && <p role="alert" className="text-sm text-danger">{error}</p>}</div>
  if (!credentials) return <section className="mx-auto w-full max-w-lg p-5"><Card className="space-y-4"><h1 className="text-2xl font-bold">Unirse a sala {code}</h1><label className="block">Tu nombre<input className="mt-2 w-full rounded-control border border-slate-custom bg-midnight p-3" value={username} maxLength={24} onChange={e => setUsername(e.target.value)} /></label>{error && <p role="alert" className="text-danger">{error}</p>}<Button disabled={!username.trim() || busy} onClick={() => void join()}>Entrar a la sala</Button><Link to="/" className="block text-muted">Volver al inicio</Link></Card></section>
  if (!room) return <section className="p-6">{status}<p>Conectando con la sala {code}…</p><Button onClick={() => { removed(); navigate('/') }}>Salir</Button></section>
  if (match?.status === 'finished' && match.result) {
    const result: BuildResult = { id: match.id, format: match.settings.format, outcome: match.outcome ?? 'draw', players: match.result.players.map(p => ({ ...playerData(match.players.find(x => x.id === p.playerId)!, id), position: p.position, points: p.points, attributesWon: p.attributesWon })), attributes: match.result.attributes, winnerIds: match.result.winnerIds, duration: match.duration ?? 0, competitive: match.settings.rules === 'standard' }
    return <section className="mx-auto w-full max-w-6xl space-y-4 p-4">{status}<h1 className="text-center text-3xl font-bold">{result.outcome === 'victory' ? '¡Victoria!' : result.outcome === 'draw' ? 'Empate' : 'Derrota'}</h1><ResultsPodium players={result.players}/><ResultsComparison result={result}/><div className="flex flex-wrap justify-center gap-3">{host && <><Button disabled={locked} onClick={() => void send({ type:'rematch' })}>Revancha</Button><Button disabled={locked} variant="secondary" onClick={() => void send({ type:'return' })}>Volver a la sala</Button></>}<Button disabled={busy} variant="ghost" onClick={() => void send({type:'leave'})}>Salir</Button></div>{!host && <p className="text-center text-muted">El anfitrión decide la revancha o el regreso a la sala.</p>}</section>
  }
  if (match?.status === 'playing') {
    const local = match.players.find(p => p.id === id)!
    const character = local.currentCharacterId ? getCharacterById(local.currentCharacterId) ?? null : null
    const selectable = !locked && !local.roundCompleted && remaining > 0 && !local.controlledByBot
    function action(attribute?: BuildAttribute) { if (!selectable || !local.currentCharacterId || !match?.round) return; const base = { roundNumber: match.round.number, characterId: local.currentCharacterId }; void send({ type:'action', matchId:match.id, action: attribute ? { ...base, type:'assign-character', attribute } : { ...base, type:'reroll' } }) }
    return <section className="mx-auto w-full max-w-[1600px] space-y-3 p-3"><header className="flex flex-wrap items-center justify-between gap-2"><div><h1 className="text-2xl font-bold">BUILD · {code}</h1>{status}</div><RoundTimer round={match.round?.number ?? 1} total={match.settings.roundTime} remaining={remaining}/><Button variant="ghost" disabled={busy} onClick={() => { if (window.confirm('¿Abandonar la partida?')) void send({type:'leave'}) }}>Salir</Button></header>{local.controlledByBot && <p className="text-warning">CPU temporal: recuperarás el control en la próxima ronda.</p>}{local.roundCompleted && <p className="text-center text-muted">Esperando a los demás jugadores…</p>}<BuildArena localPlayer={playerData(local,id)} opponents={match.players.filter(p => p.id !== id).map(p => playerData(p,id))} selectable={selectable} onSelect={action} roulette={<CharacterRoulette character={character} rerolls={local.remainingRerolls} maxRerolls={match.settings.rerolls} waiting={local.roundCompleted} onReroll={() => action()}/>}/></section>
  }
  const capacity = ROOM_CAPACITY[room.settings.format]
  const canStart = room.participants.length === capacity && room.participants.filter(p => p.type === 'human').length >= 2 && room.participants.every(p => p.ready && p.connected)
  function settings(patch: Partial<OnlineRoomSettings>) { if (!room) return; void send({ type:'settings', settings: { ...room.settings, ...patch } }) }
  return <section className="mx-auto w-full max-w-6xl space-y-4 p-4"><header className="flex flex-wrap justify-between gap-4"><div><h1 className="text-3xl font-bold">Sala privada · {code}</h1><p className="text-muted">My Hero Academia · Build · {room.participants.length}/{capacity}</p>{status}</div><Button variant="secondary" onClick={() => { if (!navigator.clipboard) { setError(`Comparte el código ${code} manualmente.`); return } void navigator.clipboard.writeText(`${location.origin}/sala/${code}`).catch(() => setError('Copia el código manualmente.')) }}>Copiar invitación</Button></header><div className="grid gap-4 md:grid-cols-2"><Card className="space-y-3"><h2 className="text-lg font-bold">Participantes</h2>{room.participants.map(p => <div key={p.id} className="rounded-control border border-slate-custom p-3 space-y-2"><div className="flex flex-wrap items-center gap-2"><h3 className="font-bold">{p.username}</h3>{p.id === id && <Badge>Tú</Badge>}{p.id === room.hostId && <Badge variant="primary">Anfitrión</Badge>}<Badge variant={p.connected && p.ready ? 'success':'default'}>{!p.connected ? 'Desconectado' : p.ready ? 'Listo' : 'No listo'}</Badge></div><div className="flex flex-wrap gap-2">{p.team && <label>Equipo <select className="bg-midnight p-1" disabled={!host || locked} value={p.team} onChange={e => void send({type:'team',playerId:p.id,team:e.target.value as 'A'|'B'})}><option>A</option><option>B</option></select></label>}{p.type === 'bot' && <label>Dificultad <select className="bg-midnight p-1" disabled={!host || locked} value={p.difficulty} onChange={e => void send({type:'difficulty',playerId:p.id,difficulty:e.target.value as PublicBotDifficulty})}>{Object.entries(DIFFICULTY_LABELS).map(([v,l]) => <option key={v} value={v}>{l}</option>)}</select></label>}{host && p.id !== id && <Button size="sm" variant="ghost" disabled={locked} onClick={() => void send({type:p.type === 'bot'?'remove-bot':'kick',playerId:p.id})}>{p.type === 'bot'?'Eliminar CPU':'Expulsar'}</Button>}</div></div>)}{Array.from({length:Math.max(0,capacity-room.participants.length)},(_,i)=><div key={i} className="flex items-center justify-between rounded-control border border-dashed border-slate-custom p-3"><span className="text-muted">Espacio libre</span>{host && <Button size="sm" disabled={locked} onClick={() => void send({type:'add-bot',difficulty:'normal'})}>Añadir CPU</Button>}</div>)}</Card><Card className="space-y-4"><h2 className="text-lg font-bold">Configuración</h2><label className="block">Formato<select aria-label="Formato" disabled={!host || locked} className="block w-full bg-midnight p-3" value={room.settings.format} onChange={e => settings({format:e.target.value as OnlineRoomSettings['format']})}>{Object.entries(FORMAT_LABELS).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label><label className="block">Reglas<select className="block w-full bg-midnight p-3" disabled={!host || locked} value={room.settings.rules} onChange={e=>settings({rules:e.target.value as OnlineRoomSettings['rules'],roundTime:30,rerolls:2})}><option value="standard">Estándar</option><option value="custom">Personalizada</option></select></label><label className="block">Tiempo por ronda<select className="block w-full bg-midnight p-3" disabled={!host || locked || room.settings.rules==='standard'} value={room.settings.roundTime} onChange={e=>settings({roundTime:Number(e.target.value)})}>{[15,20,30,45,60].map(t=><option key={t} value={t}>{t}s</option>)}</select></label><label className="block">Rerolls<select className="block w-full bg-midnight p-3" disabled={!host || locked || room.settings.rules==='standard'} value={room.settings.rerolls} onChange={e=>settings({rerolls:Number(e.target.value)})}>{[0,1,2,3,4,5].map(n=><option key={n}>{n}</option>)}</select></label><Button className="w-full" disabled={locked} variant={me?.ready?'secondary':'primary'} onClick={()=>void send({type:'ready',ready:!me?.ready})}>{me?.ready?'Cancelar listo':'Estoy listo'}</Button>{host && <Button className="w-full" disabled={locked || !canStart} onClick={()=>void send({type:'start'})}>Iniciar partida</Button>}<p className="text-xs text-muted">Se necesitan al menos dos humanos y todos deben estar listos.</p><Button disabled={busy} variant="ghost" onClick={()=>void send({type:'leave'})}>Abandonar sala</Button>{host && <Button disabled={busy} variant="danger" onClick={()=>{if(window.confirm('¿Cerrar la sala para todos?')) void send({type:'close'})}}>Cerrar sala</Button>}</Card></div></section>
}
