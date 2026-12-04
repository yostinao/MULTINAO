import { describe, expect, it } from 'vitest'
import { DEFAULT_ONLINE_ROOM_SETTINGS, BUILD_ATTRIBUTE_KEYS, type PublicMatchFormat, type RoomCommand } from '@multinao/shared'
import { createRoomState, createRoomSessionResponse } from '../../../apps/server/src/features/rooms/room.state'
import { joinRoom, isJoinRoomRequest } from '../../../apps/server/src/features/rooms/room.join'
import { advanceRoom, commandRoom, canStart, nextRoomAlarm, setPresence, snapshot, GRACE_MS, ROOM_TTL } from '../../../apps/server/src/features/rooms/room.engine'
import type { InternalRoomState } from '../../../apps/server/src/features/rooms/room.state.types'

function make(format: PublicMatchFormat = '1v1') { return createRoomState('ABC234', {username:'Host',settings:{...DEFAULT_ONLINE_ROOM_SETTINGS,format}}, 1000) }
function join(state: InternalRoomState, username = 'Guest') { const result = joinRoom(state,{code:' abc234 ',username},1000); if (!result.success) throw new Error(result.error); return result.state }
function cmd(state: InternalRoomState, id: string, input: RoomCommand, now = 1000) { commandRoom(state,id,input,now) }
function ready(state: InternalRoomState) { for (const p of state.participants) if (p.type === 'human') cmd(state,p.id,{type:'ready',ready:true}) }
function start(format: PublicMatchFormat = '1v1', bots = 0) { let s=join(make(format)); for(let i=0;i<bots;i++) cmd(s,s.hostId,{type:'add-bot',difficulty:'normal'}); while(s.participants.length < ({'1v1':2,ffa3:3,ffa4:4,'2v2':4}[format])) s=join(s); ready(s); cmd(s,s.hostId,{type:'start'}); return s }
function assign(s: InternalRoomState, id: string, attr: typeof BUILD_ATTRIBUTE_KEYS[number], now: number) { const m=s.match!; const p=m.players.find(p=>p.id===id)!; cmd(s,id,{type:'action',matchId:m.id,action:{type:'assign-character',roundNumber:m.round!.number,characterId:p.currentCharacterId!,attribute:attr}},now) }

describe('Salas reales: ingreso, anfitrión y equipos',()=>{
  it('normaliza códigos y nombres',()=>{const s=join(make(),' Guest '); expect(s.participants[1].username).toBe('Guest'); expect(s.revision).toBe(2)})
  it('rechaza código inválido',()=>{expect(isJoinRoomRequest({code:'000000',username:'x'})).toBe(false)})
  it('rechaza sala llena',()=>{expect(joinRoom(join(make()),{code:'ABC234',username:'x'})).toEqual({success:false,error:'ROOM_FULL'})})
  it('rechaza sala en juego',()=>{expect(joinRoom(start(),{code:'ABC234',username:'x'})).toEqual({success:false,error:'ROOM_NOT_WAITING'})})
  it('genera tokens independientes y privados',()=>{const s=join(make()); const a=createRoomSessionResponse(s,s.hostId); const b=createRoomSessionResponse(s,s.participants[1].id); expect(a.sessionToken).not.toBe(b.sessionToken); expect(JSON.stringify(snapshot(s,s.hostId,1000))).not.toContain(a.sessionToken); expect(JSON.stringify(snapshot(s,s.hostId,1000))).not.toContain(b.sessionToken)})
  it('prohíbe iniciar al invitado',()=>{const s=join(make());ready(s);expect(()=>cmd(s,s.participants[1].id,{type:'start'})).toThrow('HOST_ONLY')})
  it('prohíbe agregar CPU al invitado',()=>{const s=join(make('ffa3'));expect(()=>cmd(s,s.participants[1].id,{type:'add-bot',difficulty:'normal'})).toThrow('HOST_ONLY')})
  it('impide iniciar sin jugadores listos',()=>{const s=join(make());expect(canStart(s)).toBe(false);expect(()=>cmd(s,s.hostId,{type:'start'})).toThrow('ROOM_NOT_READY')})
  it('exige al menos dos humanos',()=>{const s=make();cmd(s,s.hostId,{type:'add-bot',difficulty:'normal'});ready(s);expect(canStart(s)).toBe(false)})
  it('transfiere anfitrión al salir',()=>{const s=join(make());const id=s.participants[1].id;cmd(s,s.hostId,{type:'leave'});expect(s.hostId).toBe(id);expect(s.sessions).toHaveLength(1)})
  it('expulsa y revoca token',()=>{const s=join(make());const id=s.participants[1].id;cmd(s,s.hostId,{type:'kick',playerId:id});expect(s.participants).toHaveLength(1);expect(s.sessions).toHaveLength(1);expect(()=>cmd(s,id,{type:'ready',ready:true})).toThrow('UNAUTHORIZED')})
  it('permite modificar y quitar CPU',()=>{const s=join(make('ffa3'));cmd(s,s.hostId,{type:'add-bot',difficulty:'normal'});const bot=s.participants[2];cmd(s,s.hostId,{type:'difficulty',playerId:bot.id,difficulty:'hard'});expect(bot.difficulty).toBe('hard');cmd(s,s.hostId,{type:'remove-bot',playerId:bot.id});expect(s.participants).toHaveLength(2)})
  it('equilibra equipos 2v2',()=>{const s=join(join(join(make('2v2'))));expect(s.participants.filter(p=>p.team==='A')).toHaveLength(2);expect(s.participants.filter(p=>p.team==='B')).toHaveLength(2);cmd(s,s.hostId,{type:'team',playerId:s.hostId,team:'B'});expect(s.participants.filter(p=>p.team==='B')).toHaveLength(2);expect(s.participants.find(p=>p.id===s.hostId)?.team).toBe('B')})
  it('no permite reducir capacidad por debajo de ocupación',()=>{const s=join(join(make('ffa3')));expect(()=>cmd(s,s.hostId,{type:'settings',settings:{...s.settings,format:'1v1'}})).toThrow('INVALID_SETTINGS')})
  it('cambiar reglas reinicia la confirmación',()=>{const s=join(make());ready(s);cmd(s,s.hostId,{type:'settings',settings:{...s.settings,rules:'custom',roundTime:15,rerolls:0}});expect(s.participants.every(p=>!p.ready)).toBe(true);expect(s.settings.roundTime).toBe(15)})
  it('cierra salas sin anfitrión',()=>{const s=make();cmd(s,s.hostId,{type:'leave'});expect(s.status).toBe('closed');expect(nextRoomAlarm(s)).toBeNull()})
  it('expira la sala inactiva',()=>{const s=make();advanceRoom(s,1000+ROOM_TTL);expect(s.status).toBe('closed');expect(s.sessions).toHaveLength(0)})
})

describe('Partidas y sincronización',()=>{
  it.each(['1v1','ffa3','ffa4','2v2'] as const)('ejecuta siete rondas en %s',(format)=>{const s=start(format);for(let r=0;r<7;r++)for(const p of s.participants)assign(s,p.id,BUILD_ATTRIBUTE_KEYS[r],2000+r*1000);expect(s.status).toBe('finished');expect(s.match?.players.every(p=>Object.keys(p.assignments).length===7)).toBe(true);const result=snapshot(s,s.hostId,10000).match!;expect(result.result?.attributes).toHaveLength(7);expect(result.result?.winnerIds.length).toBeGreaterThan(0);expect(JSON.stringify(result)).not.toMatch(/"(stats|evaluationNotes|value|rawScore)"/)})
  it('oculta ruletas de oponentes',()=>{const s=start();const a=snapshot(s,s.hostId,1000).match!;expect(a.players.find(p=>p.id===s.hostId)?.currentCharacterId).toBeTruthy();expect(a.players.find(p=>p.id!==s.hostId)?.currentCharacterId).toBeNull()})
  it('no avanza hasta que todos eligen',()=>{const s=start();assign(s,s.hostId,'strength',2000);expect(s.match?.round?.number).toBe(1);assign(s,s.participants[1].id,'speed',2000);expect(s.match?.round?.number).toBe(2)})
  it('rechaza acciones de otra partida',()=>{const s=start();expect(()=>cmd(s,s.hostId,{type:'action',matchId:'otro',action:{type:'reroll',roundNumber:1,characterId:s.match!.players[0].currentCharacterId!}},2000)).toThrow('INVALID_ACTION')})
  it('rechaza ronda antigua',()=>{const s=start();const char=s.match!.players[0].currentCharacterId!;assign(s,s.hostId,'strength',2000);assign(s,s.participants[1].id,'strength',2000);expect(()=>cmd(s,s.hostId,{type:'action',matchId:s.matchId!,action:{type:'reroll',roundNumber:1,characterId:char}},3000)).toThrow('STALE_ACTION')})
  it('procesa todos los plazos sin navegador',()=>{const s=start();advanceRoom(s,211000);expect(s.status).toBe('finished');expect(s.match?.finishedAt).toBe(211000)})
  it('las salas mixtas ejecutan turnos de CPU',()=>{const s=start('ffa4',2);advanceRoom(s,7000);expect(s.match?.players.filter(p=>p.type==='bot').every(p=>p.roundCompleted)).toBe(true);for(const p of s.participants.filter(p=>p.type==='human'))assign(s,p.id,'strength',8000);expect(s.match?.round?.number).toBe(2)})
  it('procesa una partida mixta completa sin clientes',()=>{const s=start('2v2',2);advanceRoom(s,211000);expect(s.status).toBe('finished');expect(s.match?.players.every(p=>new Set(Object.values(p.assignments)).size===7)).toBe(true)})
  it('conserva sala para revancha',()=>{const s=start();const old=s.matchId;advanceRoom(s,211000);cmd(s,s.hostId,{type:'rematch'},212000);expect(s.status).toBe('playing');expect(s.matchId).not.toBe(old);expect(s.match?.round?.number).toBe(1)})
  it('retorna a sala y limpia resultado',()=>{const s=start();advanceRoom(s,211000);cmd(s,s.hostId,{type:'return'},212000);expect(s.status).toBe('waiting');expect(s.match).toBeNull();expect(s.participants.every(p=>!p.ready)).toBe(true)})
})

describe('Desconexión y reconexión',()=>{
  it('respeta los 15 segundos de gracia',()=>{const s=start();const id=s.participants[1].id;setPresence(s,id,false,2000);advanceRoom(s,2000+GRACE_MS-1);expect(s.takeoverIds).not.toContain(id);expect(nextRoomAlarm(s)).toBe(17000)})
  it('recupera inmediatamente antes de la gracia',()=>{const s=start();const id=s.participants[1].id;setPresence(s,id,false,2000);setPresence(s,id,true,3000);advanceRoom(s,17000);expect(s.takeoverIds).not.toContain(id);expect(s.match!.players[1].connected).toBe(true)})
  it('activa CPU normal temporal y marca abandono',()=>{const s=start();const id=s.participants[1].id;setPresence(s,id,false,2000);advanceRoom(s,17000);expect(s.takeoverIds).toContain(id);expect(s.match!.players[1].abandoned).toBe(true);expect(s.match!.players[1].roundCompleted).toBe(true)})
  it('recupera el control en la siguiente ronda',()=>{const s=start();const id=s.participants[1].id;setPresence(s,id,false,2000);advanceRoom(s,17000);setPresence(s,id,true,18000);expect(snapshot(s,id,18000).match!.players[1].controlledByBot).toBe(true);assign(s,s.hostId,'strength',18000);expect(s.match?.round?.number).toBe(2);expect(snapshot(s,id,18000).match!.players[1].controlledByBot).toBe(false);expect(s.match!.players[1].abandoned).toBe(true)})
  it('expulsa invitado inactivo del lobby tras gracia',()=>{const s=join(make());const id=s.participants[1].id;setPresence(s,id,false,2000);advanceRoom(s,17000);expect(s.participants).toHaveLength(1)})
  it('salir durante partida conserva sustituto y cambia anfitrión',()=>{const s=start();const id=s.hostId;cmd(s,id,{type:'leave'},2000);expect(s.hostId).toBe(s.participants[1].id);expect(s.takeoverIds).toContain(id);expect(s.sessions).toHaveLength(1);expect(s.match!.players[0].abandoned).toBe(true)})
})

it('No aplica una sustitución retroactiva a una ronda vencida',()=>{
  const s=start();const id=s.participants[1].id
  setPresence(s,id,false,25000)
  advanceRoom(s,40000)
  expect(s.match?.round?.number).toBe(2)
  expect(s.takeoverIds).toContain(id)
  expect(s.match!.players[1].abandoned).toBe(true)
  expect(Object.keys(s.match!.players[1].assignments)).toHaveLength(2)
})
