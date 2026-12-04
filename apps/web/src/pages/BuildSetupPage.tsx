
import { useState } from 'react'
import { DEFAULT_ONLINE_ROOM_SETTINGS } from '@multinao/shared'
import { createOnlineRoom, saveCredentials, roomError } from '../features/rooms/online.api'
import { Link, useNavigate } from 'react-router'
import { motion } from 'motion/react'

import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Users,
  Trophy,
  Settings,
  Swords,
  Clock,
  RefreshCw,
  CheckCircle2,
} from 'lucide-react'

import { Button, Badge, Card } from '../components/ui'
import { cn } from '../lib/cn'

import {
  FORMAT_LABELS,
  DIFFICULTY_LABELS,
  type GameMode,
  type GameRules,
  type Difficulty,
  type GameFormat,
} from '../features/rooms/room.types'

import {
  createPreviewRoomCode,
} from '../features/rooms/room.utils'

export default function BuildSetupPage() {
  const navigate = useNavigate()

  const [mode, setMode] = useState<GameMode>('cpu')
  const [rules, setRules] = useState<GameRules>('standard')
  const [difficulty, setDifficulty] =
    useState<Difficulty>('normal')
  const [format, setFormat] =
    useState<GameFormat>('1v1')

  const [username, setUsername] = useState('Invitado')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function prepareRoom() {
    if (busy) return
    if (mode === 'online') {
      setBusy(true); setError('')
      try { const result = await createOnlineRoom({ username, settings: { ...DEFAULT_ONLINE_ROOM_SETTINGS, format, rules } }); saveCredentials(result); navigate(`/sala/${result.room.code}`) }
      catch(e) { setError(roomError(e)) } finally { setBusy(false) }
      return
    }
    const code = createPreviewRoomCode()

    const params = new URLSearchParams({
      mode,
      rules,
      difficulty,
      format: mode === 'cpu' ? '1v1' : format,
    })

    navigate(`/sala/${code}?${params.toString()}`)
  }

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="mx-auto flex w-full max-w-300 flex-1 flex-col gap-5 px-4 py-6 sm:px-8"
    >
      <Link
        to="/universos/my-hero-academia"
        className="flex w-fit items-center gap-2 text-sm text-muted hover:text-ice"
      >
        <ArrowLeft size={18} />
        Volver a minijuegos
      </Link>

      <header className="flex items-center gap-4">
        <div className="rounded-panel border border-electric/30 bg-electric/10 p-4">
          <Swords size={36} className="text-electric" />
        </div>

        <div>
          <Badge variant="success">
            My Hero Academia
          </Badge>

          <h1 className="mt-2 text-4xl font-bold tracking-wider">
            BUILD
          </h1>
        </div>
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-[1fr_340px]">
        <div className="space-y-5">
          <Card>
            <h2 className="mb-4 text-lg font-bold">
              Modalidad de juego
            </h2>

            <div className="grid gap-3 sm:grid-cols-2">
              {([
                {
                  id: 'cpu',
                  title: 'Contra la CPU',
                  description: 'Desafía a la máquina.',
                  icon: Bot,
                },
                {
                  id: 'online',
                  title: 'Multijugador',
                  description: 'Compite con tus amigos.',
                  icon: Users,
                },
              ] as const).map((option) => {
                const Icon = option.icon

                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={mode === option.id}
                    onClick={() => setMode(option.id)}
                    className={cn(
                      'flex flex-col gap-3 rounded-card border p-4 text-left transition-all',
                      mode === option.id
                        ? 'border-electric bg-electric/10'
                        : 'border-slate-custom bg-midnight/30 hover:border-electric/40',
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <Icon size={27} className="text-electric" />

                      {mode === option.id && (
                        <CheckCircle2 size={18} className="text-electric" />
                      )}
                    </div>

                    <h3 className="font-bold">
                      {option.title}
                    </h3>

                    <p className="text-xs text-muted">
                      {option.description}
                    </p>
                  </button>
                )
              })}
            </div>
          </Card>

          <Card>
            {mode === 'cpu' ? (
              <>
                <h2 className="mb-4 text-lg font-bold">
                  Dificultad
                </h2>

                <div className="grid grid-cols-3 gap-2">
                  {Object.entries(DIFFICULTY_LABELS).map(
                    ([value, label]) => (
                      <Button
                        key={value}
                        variant={
                          difficulty === value
                            ? 'primary'
                            : 'secondary'
                        }
                        aria-pressed={difficulty === value}
                        onClick={() =>
                          setDifficulty(value as Difficulty)
                        }
                      >
                        {label}
                      </Button>
                    ),
                  )}
                </div>

                <p className="mt-4 text-xs text-muted">
                  La dificultad modifica la estrategia de
                  la CPU, no las probabilidades de la ruleta.
                </p>
              </>
            ) : (
              <>
                <h2 className="mb-4 text-lg font-bold">
                  Formato de partida
                </h2>

                <div className="grid gap-3 sm:grid-cols-2">
                  {Object.entries(FORMAT_LABELS).map(
                    ([value, label]) => (
                      <Button
                        key={value}
                        variant={
                          format === value
                            ? 'primary'
                            : 'secondary'
                        }
                        aria-pressed={format === value}
                        onClick={() =>
                          setFormat(value as GameFormat)
                        }
                        className="h-auto whitespace-normal py-3"
                      >
                        {label}
                      </Button>
                    ),
                  )}
                </div>
              </>
            )}
          </Card>

          <Card>
            <h2 className="mb-4 text-lg font-bold">
              Reglas de la partida
            </h2>

            <div className="space-y-3">
              {([
                {
                  id: 'standard',
                  title: 'Estándar',
                  description: 'Reglas oficiales y estadísticas competitivas.',
                  icon: Trophy,
                },
                {
                  id: 'custom',
                  title: 'Personalizada',
                  description: 'Configura las reglas a tu manera.',
                  icon: Settings,
                },
              ] as const).map((option) => {
                const Icon = option.icon

                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={rules === option.id}
                    onClick={() => setRules(option.id)}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-card border p-4 text-left transition-all',
                      rules === option.id
                        ? 'border-electric bg-electric/10'
                        : 'border-slate-custom hover:border-electric/40',
                    )}
                  >
                    <Icon size={24} className="shrink-0 text-electric" />

                    <div className="flex-1">
                      <h3 className="font-bold">
                        {option.title}
                      </h3>

                      <p className="mt-1 text-xs text-muted">
                        {option.description}
                      </p>
                    </div>

                    {rules === option.id && (
                      <CheckCircle2 size={18} className="shrink-0 text-electric" />
                    )}
                  </button>
                )
              })}
            </div>
          </Card>
        </div>

        <Card className="space-y-5">
          <h2 className="text-xl font-bold">
            Resumen de partida
          </h2>

          {[
            {
              label: 'Modalidad',
              value: mode === 'cpu' ? 'CPU' : 'Multijugador',
            },
            {
              label: 'Formato',
              value: mode === 'cpu'
                ? '1 vs 1'
                : FORMAT_LABELS[format],
            },
            ...(mode === 'cpu'
              ? [{
                  label: 'Dificultad',
                  value: DIFFICULTY_LABELS[difficulty],
                }]
              : []),
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between gap-3 text-sm"
            >
              <span className="text-muted">
                {item.label}
              </span>

              <span className="text-right font-semibold">
                {item.value}
              </span>
            </div>
          ))}

          <div className="flex items-center justify-between text-sm">
            <span className="text-muted">Reglas</span>

            <Badge variant={rules === 'standard' ? 'primary' : 'special'}>
              {rules === 'standard' ? 'Estándar' : 'Personalizada'}
            </Badge>
          </div>

          <div className="grid grid-cols-3 gap-2 border-t border-slate-custom pt-4">
            {[
              { label: 'Rondas', value: '7', icon: Swords },
              {
                label: 'Tiempo',
                value: rules === 'standard' ? '30s' : '—',
                icon: Clock,
              },
              {
                label: 'Rerolls',
                value: rules === 'standard' ? '2' : '—',
                icon: RefreshCw,
              },
            ].map((item) => {
              const Icon = item.icon

              return (
                <div
                  key={item.label}
                  className="rounded-card bg-midnight/60 p-3 text-center"
                >
                  <Icon size={18} className="mx-auto text-muted" />

                  <p className="mt-2 font-display text-2xl font-bold">
                    {item.value}
                  </p>

                  <span className="text-xs text-muted">
                    {item.label}
                  </span>
                </div>
              )
            })}
          </div>

          <p className="rounded-card border border-slate-custom bg-midnight/40 p-3 text-xs leading-relaxed text-muted">
            {rules === 'standard'
              ? 'Reglas oficiales de MULTINAO.'
              : 'Podrás modificar las reglas en la sala de juego.'}
          </p>

          {mode === 'online' && <label className="block">Tu nombre<input value={username} maxLength={24} onChange={e=>setUsername(e.target.value)} className="block w-full rounded-control border border-slate-custom bg-midnight p-3"/></label>}
          {error && <p role="alert" className="text-danger">{error}</p>}
          <Button
            size="lg"
            className="w-full"
            disabled={busy || (mode === 'online' && !username.trim())}
            onClick={() => void prepareRoom()}
          >
            {mode === 'cpu'
              ? 'Preparar partida'
              : 'Crear sala'}

            <ArrowRight size={18} />
          </Button>
        </Card>
      </div>
    </motion.section>
  )
}
