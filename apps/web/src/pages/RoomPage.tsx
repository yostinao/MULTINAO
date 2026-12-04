
import { useState } from 'react'
import OnlineRoomPage from '../features/rooms/OnlineRoomPage'
import { useNavigate } from 'react-router'
import {
  Link,
  useParams,
  useSearchParams,
} from 'react-router'

import { motion } from 'motion/react'

import {
  ArrowLeft,
  Copy,
  Check,
  Users,
  Settings,
  Play,
  ShieldCheck,
  Clock,
  RefreshCw,
  Swords,
} from 'lucide-react'

import {
  Button,
  Badge,
  Card,
  Progress,
} from '../components/ui'

import PlayerSlot from '../features/rooms/PlayerSlot'

import {
  STANDARD_RULES,
  FORMAT_LABELS,
  DIFFICULTY_LABELS,
  type Difficulty,
  type RoomPlayer,
  type GameFormat,
  type RoomSettings,
} from '../features/rooms/room.types'

import {
  createBot,
  getRoomCapacity,
  readRoomSettings,
} from '../features/rooms/room.utils'

function createInitialPlayers(
  settings: RoomSettings,
): Array<RoomPlayer | undefined> {
  const players: Array<RoomPlayer | undefined> =
    Array(4).fill(undefined)

  players[0] = {
    id: 'local-host',
    name: 'Invitado',
    type: 'human',
    isHost: true,
    ready: true,
  }

  if (settings.mode === 'cpu') {
    players[1] = createBot(settings.difficulty)
  }

  return players
}

export default function RoomPage() {
  const { code } = useParams()
  const [params] = useSearchParams()

  if (params.get('mode') !== 'cpu') return <OnlineRoomPage key={code} code={(code ?? '').toUpperCase()} />

  return (
    <RoomContent
      key={`${code}-${params.toString()}`}
      code={(code ?? '').toUpperCase()}
      initialSettings={readRoomSettings(params)}
    />
  )
}

function RoomContent({
  code,
  initialSettings,
}: {
  code: string
  initialSettings: RoomSettings
}) {
  const navigate = useNavigate()
  const [settings, setSettings] =
    useState<RoomSettings>(initialSettings)

  const [players, setPlayers] = useState(
    () => createInitialPlayers(initialSettings),
  )

  const [copied, setCopied] = useState(false)
  const [notice, setNotice] = useState('')

  const capacity = getRoomCapacity(settings.format)
  const activePlayers = players.slice(0, capacity)
  const occupied = activePlayers.filter(Boolean).length

  const humanCount = activePlayers.filter(
    (player) => player?.type === 'human',
  ).length

  const canStart =
    occupied === capacity &&
    activePlayers.every((player) => player?.ready) &&
    (settings.mode === 'cpu' || humanCount >= 2)

  function updateSettings(patch: Partial<RoomSettings>) {
    setSettings((previous) => ({
      ...previous,
      ...patch,
    }))

    setNotice('')
  }

  function changeFormat(format: GameFormat) {
    const newCapacity = getRoomCapacity(format)

    setPlayers((previous) =>
      previous.map((player, index) =>
        index < newCapacity ? player : undefined,
      ),
    )

    updateSettings({ format })
  }

  function addBot(index: number) {
    if (index === 0 || index >= capacity) return

    setPlayers((previous) =>
      previous.map((player, position) =>
        position === index && !player
          ? createBot()
          : player,
      ),
    )
  }

  function removeBot(index: number) {
    setPlayers((previous) =>
      previous.map((player, position) =>
        position === index && player?.type === 'bot'
          ? undefined
          : player,
      ),
    )
  }

  function changeDifficulty(
    index: number,
    difficulty: Difficulty,
  ) {
    setPlayers((previous) =>
      previous.map((player, position) =>
        position === index && player?.type === 'bot'
          ? {
              ...player,
              difficulty,
              name: `CPU ${DIFFICULTY_LABELS[difficulty]}`,
            }
          : player,
      ),
    )

    if (settings.mode === 'cpu') {
      updateSettings({ difficulty })
    }
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)

      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      setNotice('No se pudo copiar. Selecciona el código manualmente.')
    }
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="
        mx-auto flex w-full max-w-360
        flex-1 flex-col gap-5
        px-4 py-6 sm:px-8 lg:px-10
      "
    >
      <Link
        to="/jugar/build"
        className="
          flex w-fit items-center gap-2
          text-sm text-muted hover:text-ice
        "
      >
        <ArrowLeft size={18} />
        Volver a configuración
      </Link>

      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="success">
              My Hero Academia
            </Badge>

            <Badge variant="primary">
              Build
            </Badge>

            <Badge variant="warning">
              Sala de demostración
            </Badge>
          </div>

          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
            Sala de juego
          </h1>

          <p className="mt-2 text-sm text-muted">
            Prepara los jugadores y las reglas de la partida.
          </p>
        </div>

        {settings.mode === 'online' && (
          <Card className="min-w-48 p-4">
            <p className="text-xs font-medium text-muted">
              CÓDIGO DE SALA
            </p>

            <div className="mt-2 flex items-center gap-3">
              <span className="select-all font-display text-2xl font-bold tracking-widest text-electric-hover">
                {code}
              </span>

              <Button
                variant="ghost"
                size="sm"
                aria-label="Copiar código"
                onClick={copyCode}
              >
                {copied
                  ? <Check size={17} />
                  : <Copy size={17} />}
              </Button>
            </div>
          </Card>
        )}
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-[1fr_340px]">
        <Card className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Users size={21} className="text-electric" />
              Jugadores
            </h2>

            <Badge variant="primary">
              {occupied}/{capacity}
            </Badge>
          </div>

          <Progress
            label="Ocupación de la sala"
            value={occupied}
            max={capacity}
          />

          <div className="grid gap-3 sm:grid-cols-2">
            {activePlayers.map((player, index) => (
              <PlayerSlot
                key={index}
                player={player}
                team={
                  settings.format === '2v2'
                    ? index < 2 ? 'A' : 'B'
                    : undefined
                }
                canAddBot={settings.mode === 'online'}
                canRemoveBot={settings.mode === 'online'}
                onAddBot={() => addBot(index)}
                onRemoveBot={() => removeBot(index)}
                onDifficultyChange={(difficulty) =>
                  changeDifficulty(index, difficulty)
                }
              />
            ))}
          </div>

          <div className="rounded-control border border-slate-custom bg-midnight/40 p-4">
            <p className="text-sm font-semibold">
              {settings.mode === 'cpu'
                ? 'Partida individual contra CPU'
                : 'Sala privada multijugador'}
            </p>

            <p className="mt-2 text-xs leading-relaxed text-muted">
              {settings.mode === 'cpu'
                ? 'Selecciona la dificultad de tu rival antes de comenzar.'
                : 'Las invitaciones reales y la incorporación de otros jugadores estarán disponibles cuando implementemos el multijugador.'}
            </p>
          </div>
        </Card>

        <Card className="space-y-5">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <Settings size={21} className="text-electric" />
            Configuración
          </h2>

          <div>
            <label
              htmlFor="room-format"
              className="mb-2 block text-sm font-medium"
            >
              Formato
            </label>

            <select
              id="room-format"
              value={settings.format}
              disabled={settings.mode === 'cpu'}
              onChange={(event) =>
                changeFormat(event.target.value as GameFormat)
              }
              className="
                min-h-11 w-full rounded-control
                border border-slate-custom bg-midnight
                px-3 text-sm disabled:opacity-60
              "
            >
              {Object.entries(FORMAT_LABELS).map(
                ([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ),
              )}
            </select>
          </div>

          <div>
            <p className="mb-2 text-sm font-medium">
              Reglas
            </p>

            <div className="grid grid-cols-2 gap-2">
              <Button
                variant={
                  settings.rules === 'standard'
                    ? 'primary'
                    : 'secondary'
                }
                aria-pressed={settings.rules === 'standard'}
                onClick={() =>
                  updateSettings({
                    rules: 'standard',
                    ...STANDARD_RULES,
                  })
                }
              >
                Estándar
              </Button>

              <Button
                variant={
                  settings.rules === 'custom'
                    ? 'primary'
                    : 'secondary'
                }
                aria-pressed={settings.rules === 'custom'}
                onClick={() =>
                  updateSettings({ rules: 'custom' })
                }
              >
                Personalizada
              </Button>
            </div>
          </div>

          {settings.rules === 'custom' && (
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="round-time"
                  className="mb-2 block text-sm text-muted"
                >
                  Tiempo por ronda
                </label>

                <select
                  id="round-time"
                  value={settings.roundTime}
                  onChange={(event) =>
                    updateSettings({
                      roundTime: Number(event.target.value),
                    })
                  }
                  className="min-h-11 w-full rounded-control border border-slate-custom bg-midnight px-3 text-sm"
                >
                  {[15, 20, 30, 45, 60].map((time) => (
                    <option key={time} value={time}>
                      {time} segundos
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="room-rerolls"
                  className="mb-2 block text-sm text-muted"
                >
                  Rerolls por partida
                </label>

                <select
                  id="room-rerolls"
                  value={settings.rerolls}
                  onChange={(event) =>
                    updateSettings({
                      rerolls: Number(event.target.value),
                    })
                  }
                  className="min-h-11 w-full rounded-control border border-slate-custom bg-midnight px-3 text-sm"
                >
                  {[0, 1, 2, 3, 4, 5].map((count) => (
                    <option key={count} value={count}>
                      {count}
                    </option>
                  ))}
                </select>
              </div>

              <p className="text-xs text-muted">
                El filtro de personajes estará disponible
                cuando incorporemos el catálogo.
              </p>
            </div>
          )}

          <div className="grid grid-cols-3 gap-2 border-t border-slate-custom pt-4 text-center">
            <div className="rounded-card bg-midnight p-3">
              <Swords size={17} className="mx-auto text-muted" />
              <p className="mt-2 font-display text-xl font-bold">
                {settings.rounds}
              </p>
              <span className="text-xs text-muted">
                Rondas
              </span>
            </div>

            <div className="rounded-card bg-midnight p-3">
              <Clock size={17} className="mx-auto text-muted" />
              <p className="mt-2 font-display text-xl font-bold">
                {settings.roundTime}s
              </p>
              <span className="text-xs text-muted">
                Tiempo
              </span>
            </div>

            <div className="rounded-card bg-midnight p-3">
              <RefreshCw size={17} className="mx-auto text-muted" />
              <p className="mt-2 font-display text-xl font-bold">
                {settings.rerolls}
              </p>
              <span className="text-xs text-muted">
                Rerolls
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-control bg-midnight/50 p-3">
            <ShieldCheck
              size={18}
              className="shrink-0 text-electric"
            />

            <p className="text-xs leading-relaxed text-muted">
              {settings.rules === 'standard'
                ? 'Modalidad con reglas oficiales.'
                : 'Las partidas personalizadas no afectarán las estadísticas competitivas.'}
            </p>
          </div>

          <Button
            size="lg"
            disabled={!canStart}
            className="w-full"
            onClick={() =>
              navigate(`/jugar/build/cpu?difficulty=${settings.difficulty}&rules=${settings.rules}&roundTime=${settings.roundTime}&rerolls=${settings.rerolls}`)
            }
          >
            <Play size={18} />

            {canStart
              ? 'Iniciar partida'
              : occupied < capacity
                ? 'Esperando jugadores'
                : 'Esperando otro jugador humano'}
          </Button>

          {notice && (
            <p
              role="status"
              className="rounded-control bg-electric/10 p-3 text-xs text-electric-hover"
            >
              {notice}
            </p>
          )}

          <Link
            to="/"
            className="block text-center text-sm text-muted hover:text-danger"
          >
            Abandonar sala
          </Link>
        </Card>
      </div>
    </motion.section>
  )
}
