
import { useState } from 'react'
import { Link } from 'react-router'
import { motion } from 'motion/react'

import {
  ArrowRight,
  Gamepad2,
  Users,
  LogIn,
  ChartNoAxesColumn,
  Swords,
  X,
  Hash,
} from 'lucide-react'

import Logo from '../components/common/Logo'

import {
  Button,
  Card,
  Badge,
  Input,
} from '../components/ui'

const quickActions = [
  {
    title: 'Crear sala',
    description: 'Invita a tus amigos y empieza una partida.',
    icon: Users,
    path: '/jugar/build',
    color: 'text-electric',
    background: 'bg-electric/10',
  },
  {
    title: 'Unirse a sala',
    description: 'Introduce el código de una sala privada.',
    icon: LogIn,
    path: '',
    color: 'text-special',
    background: 'bg-special/10',
  },
  {
    title: 'Mi perfil',
    description: 'Consulta tus estadísticas e historial.',
    icon: ChartNoAxesColumn,
    path: '/perfil',
    color: 'text-success',
    background: 'bg-success/10',
  },
]

export default function HomePage() {
  const [showJoin, setShowJoin] = useState(false)
  const [roomCode, setRoomCode] = useState('')

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="
        mx-auto flex w-full max-w-360 flex-1
        flex-col justify-center gap-6
        px-4 py-6 sm:px-8 lg:px-10
      "
    >
      {/* Presentación principal */}

      <section
        className="
          relative isolate overflow-hidden
          rounded-panel border border-slate-custom
          bg-navy shadow-panel
        "
      >
        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute inset-0 -z-10
            bg-[radial-gradient(ellipse_at_85%_50%,rgba(59,130,246,0.18),transparent_65%)]
          "
        />

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute inset-0 -z-10
            opacity-[0.04]
            bg-[linear-gradient(#ffffff_1px,transparent_1px),linear-gradient(90deg,#ffffff_1px,transparent_1px)]
            bg-size-[32px_32px]
          "
        />

        <div className="grid items-center lg:grid-cols-[1.5fr_1fr]">
          <div className="px-6 py-8 sm:px-10 sm:py-10 lg:px-12">
            <div className="mb-4">
              <Badge variant="primary">
                <Swords size={14} />
                EL DESAFÍO COMIENZA AQUÍ
              </Badge>
            </div>

            <h1
              aria-label="MULTINAO"
              className="
                text-4xl font-bold leading-tight
                tracking-tight sm:text-5xl xl:text-6xl
              "
            >
              Conoce. Juega.
              <span className="block text-electric">
                Domina.
              </span>
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted sm:text-base">
              Demuestra cuánto sabes de tus universos favoritos.
              Construye, compite y desafía a tus amigos en
              minijuegos de cultura geek.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/universos"
                className="
                  inline-flex min-h-12 items-center justify-center gap-2
                  rounded-control bg-electric px-6
                  font-semibold text-midnight
                  transition-all hover:bg-electric-hover
                  active:scale-[0.97]
                "
              >
                <Gamepad2 size={20} />
                Jugar ahora
                <ArrowRight size={18} />
              </Link>

              <button
                type="button"
                onClick={() => setShowJoin(true)}
                className="
                  inline-flex min-h-12 items-center justify-center gap-2
                  rounded-control border border-slate-custom
                  bg-midnight/50 px-5 text-sm font-semibold
                  text-ice transition-colors hover:bg-surface-hover
                "
              >
                <Users size={18} />
                Unirse a sala
              </button>
            </div>
          </div>

          {/* Decoración de marca */}

          <div className="relative hidden h-full min-h-72 items-center justify-center lg:flex">
            <div
              aria-hidden="true"
              className="absolute h-64 w-64 rounded-full bg-electric/10 blur-3xl"
            />

            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6 }}
              className="relative flex h-72 w-72 items-center justify-center"
            >
              <div className="absolute inset-0 rotate-45 rounded-[44px] border border-electric/10" />
              <div className="absolute inset-6 rotate-45 rounded-[32px] border border-electric/20" />
              <div className="absolute inset-12 rotate-45 rounded-[24px] border border-electric/25" />

              <Logo
                variant="icon"
                size="xl"
                className="relative drop-shadow-[0_0_30px_rgba(59,130,246,0.35)]"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Accesos rápidos */}

      <div className="grid gap-3 md:grid-cols-3">
        {quickActions.map((action) => {
          const Icon = action.icon

          const content = (
            <>
              <div
                className={`
                  flex h-11 w-11 shrink-0 items-center
                  justify-center rounded-control
                  ${action.background}
                `}
              >
                <Icon size={22} className={action.color} />
              </div>

              <div className="min-w-0 flex-1 text-left">
                <h2 className="font-bold text-ice">
                  {action.title}
                </h2>

                <p className="mt-1 text-xs leading-relaxed text-muted">
                  {action.description}
                </p>
              </div>

              <ArrowRight
                size={18}
                className="
                  shrink-0 text-muted
                  transition-transform
                  group-hover:translate-x-1
                  group-hover:text-ice
                "
              />
            </>
          )

          const classes = `
            group flex w-full items-center gap-4
            rounded-panel border border-slate-custom
            bg-navy p-4 transition-all duration-200
            hover:border-electric/50 hover:bg-surface-hover
            active:scale-[0.98]
          `

          return action.path ? (
            <Link
              key={action.title}
              to={action.path}
              className={classes}
            >
              {content}
            </Link>
          ) : (
            <button
              key={action.title}
              type="button"
              onClick={() => setShowJoin(true)}
              className={classes}
            >
              {content}
            </button>
          )
        })}
      </div>

      {/* Universos disponibles */}

      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">
              Universos disponibles
            </h2>

            <p className="mt-1 text-xs text-muted">
              Elige tu mundo favorito.
            </p>
          </div>

          <Link
            to="/universos"
            className="
              flex items-center gap-2 text-sm
              font-medium text-electric-hover
              hover:text-ice
            "
          >
            Ver todos
            <ArrowRight size={16} />
          </Link>
        </div>

        <Link
          to="/universos/my-hero-academia"
          className="
            group relative isolate flex min-h-36
            items-center justify-between overflow-hidden
            rounded-panel border border-success/20
            bg-navy p-5 transition-all
            hover:border-success/50 sm:px-8
          "
        >
          <div
            aria-hidden="true"
            className="
              absolute inset-0 -z-10
              bg-linear-to-r from-[#11291F] via-[#10221E] to-midnight
            "
          />

          <span
            aria-hidden="true"
            className="
              pointer-events-none absolute -right-3
              top-1/2 -z-10 -translate-y-1/2
              font-display text-[100px] font-bold
              italic leading-none text-success/5
              sm:text-[150px]
            "
          >
            MHA
          </span>

          <div>
            <Badge variant="success" dot>
              Disponible
            </Badge>

            <h3 className="mt-3 text-2xl font-bold sm:text-3xl">
              My Hero Academia
            </h3>

            <p className="mt-1 text-sm text-muted">
              1 minijuego disponible · Build
            </p>
          </div>

          <div
            className="
              flex h-11 w-11 shrink-0 items-center
              justify-center rounded-full border
              border-success/30 bg-success/10
              text-success transition-all
              group-hover:translate-x-1
              group-hover:bg-success/20
            "
          >
            <ArrowRight size={22} />
          </div>
        </Link>
      </section>

      {/* Formulario provisional para unirse a salas */}

      {showJoin && (
        <div
          className="
            fixed inset-0 z-50 flex items-center
            justify-center bg-black/75 p-4
            backdrop-blur-sm
          "
          onClick={() => setShowJoin(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md"
            onClick={(event) => event.stopPropagation()}
          >
            <Card role="dialog" aria-modal="true" aria-labelledby="join-title">
              <div className="mb-5 flex items-center justify-between">
                <h2 id="join-title" className="text-xl font-bold">
                  Unirse a sala
                </h2>

                <Button
                  variant="ghost"
                  size="sm"
                  aria-label="Cerrar"
                  onClick={() => setShowJoin(false)}
                >
                  <X size={20} />
                </Button>
              </div>

              <p className="mb-5 text-sm text-muted">
                Introduce el código de seis caracteres
                que te ha compartido tu amigo.
              </p>

              <Input
                label="Código de sala"
                placeholder="ABC123"
                value={roomCode}
                maxLength={6}
                autoComplete="off"
                icon={<Hash size={18} />}
                onChange={(event) => {
                  setRoomCode(
                    event.target.value
                      .toUpperCase()
                      .replace(/[^A-Z0-9]/g, '')
                  )
                }}
              />

              <div className="mt-6">
                {roomCode.length === 6 ? (
                  <Link
                    to={`/sala/${roomCode}`}
                    className="
                      flex min-h-11 w-full items-center
                      justify-center rounded-control
                      bg-electric font-semibold text-midnight
                      hover:bg-electric-hover
                    "
                  >
                    Unirse a la sala
                  </Link>
                ) : (
                  <Button disabled className="w-full">
                    Unirse a la sala
                  </Button>
                )}
              </div>

              <p className="mt-4 text-center text-xs text-muted">
                Necesitarás el código privado y un nombre de jugador.
              </p>
            </Card>
          </motion.div>
        </div>
      )}
    </motion.section>
  )
}
