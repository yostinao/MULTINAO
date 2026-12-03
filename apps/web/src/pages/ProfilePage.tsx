
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { motion } from 'motion/react'

import {
  Gamepad2,
  Trophy,
  ShieldX,
  Handshake,
  ChartNoAxesColumn,
  Flame,
  Award,
  Users,
  Bot,
  UserRound,
  LogIn,
} from 'lucide-react'

import {
  Avatar,
  Badge,
  Button,
  Card,
} from '../components/ui'

import StatCard from '../features/profiles/StatCard'
import MatchHistory from '../features/profiles/MatchHistory'
import AttributePerformance from '../features/profiles/AttributePerformance'

import {
  EMPTY_PROFILE,
  PREVIEW_PROFILE,
} from '../features/profiles/profile.preview'

import type {
  MatchCategory,
} from '../features/profiles/profile.types'

const categories = [
  {
    id: 'human',
    label: 'Multijugador',
    icon: Users,
  },
  {
    id: 'cpu',
    label: 'Contra CPU',
    icon: Bot,
  },
  {
    id: 'mixed',
    label: 'Mixtas',
    icon: Gamepad2,
  },
] as const

export default function ProfilePage() {
  const [params] = useSearchParams()

  const isPreview =
    import.meta.env.DEV &&
    params.get('preview') === 'true'

  const profile = isPreview
    ? PREVIEW_PROFILE
    : EMPTY_PROFILE

  const [category, setCategory] =
    useState<MatchCategory>('human')

  const [historyFilter, setHistoryFilter] =
    useState<'all' | 'standard' | 'custom'>('all')

  const stats = profile.statistics[category]

  const winrate = stats.played > 0
    ? (stats.wins / stats.played) * 100
    : 0

  const formattedWinrate =
    winrate.toLocaleString('es-CO', {
      maximumFractionDigits: 1,
    }) + '%'

  const history = profile.history
    .filter((match) => (
      match.category === category &&
      (
        historyFilter === 'all' ||
        match.rules === historyFilter
      )
    ))
    .sort(
      (a, b) =>
        new Date(b.date).getTime() -
        new Date(a.date).getTime(),
    )

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="
        mx-auto flex w-full max-w-360
        flex-1 flex-col gap-5
        px-4 py-6 sm:px-8 lg:px-10
      "
    >
      <header>
        <div className="mb-2 flex items-center gap-2 text-electric">
          <UserRound size={19} />

          <span className="text-xs font-semibold tracking-widest">
            TU RENDIMIENTO
          </span>
        </div>

        <h1 className="text-3xl font-bold sm:text-4xl">
          Mi perfil
        </h1>
      </header>

      <Card className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-0 h-40 w-80 rounded-full bg-electric/10 blur-3xl"
        />

        <div className="relative flex flex-wrap items-center gap-5">
          <Avatar
            name={profile.username}
            src={profile.avatar}
            size="xl"
            className="border-2 border-electric/50"
          />

          <div className="min-w-0 flex-1">
            <h2 className="truncate text-2xl font-bold">
              {profile.username}
            </h2>

            <p className="mt-2 text-sm text-muted">
              {profile.isGuest
                ? 'Jugador invitado'
                : 'Miembro de MULTINAO'}
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              {profile.isGuest ? (
                <Badge>Sin cuenta</Badge>
              ) : (
                <Badge variant="primary">
                  Perfil competitivo
                </Badge>
              )}

              {isPreview && (
                <Badge variant="warning">
                  Demostración
                </Badge>
              )}
            </div>
          </div>

          {profile.isGuest && (
            <Link
              to="/registro"
              className="
                flex min-h-11 items-center justify-center
                gap-2 rounded-control bg-electric
                px-5 text-sm font-bold text-midnight
                hover:bg-electric-hover
              "
            >
              <LogIn size={17} />
              Crear cuenta
            </Link>
          )}
        </div>

        {profile.isGuest && (
          <p className="mt-5 border-t border-slate-custom pt-4 text-xs leading-relaxed text-muted">
            Cuando el sistema de cuentas esté disponible,
            podrás crear una cuenta para conservar tu
            historial y estadísticas competitivas.
          </p>
        )}
      </Card>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold">
            Estadísticas competitivas
          </h2>

          <div className="flex flex-wrap gap-2">
            {categories.map((option) => {
              const Icon = option.icon

              return (
                <Button
                  key={option.id}
                  size="sm"
                  variant={
                    category === option.id
                      ? 'primary'
                      : 'secondary'
                  }
                  aria-pressed={
                    category === option.id
                  }
                  onClick={() =>
                    setCategory(option.id)
                  }
                >
                  <Icon size={15} />
                  {option.label}
                </Button>
              )
            })}
          </div>
        </div>

        <div
          key={category}
          className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7"
        >
          <StatCard
            label="Partidas"
            value={stats.played}
            icon={Gamepad2}
          />

          <StatCard
            label="Victorias"
            value={stats.wins}
            icon={Trophy}
            color="success"
          />

          <StatCard
            label="Derrotas"
            value={stats.losses}
            icon={ShieldX}
            color="danger"
          />

          <StatCard
            label="Empates"
            value={stats.draws}
            icon={Handshake}
            color="default"
          />

          <StatCard
            label="Winrate"
            value={formattedWinrate}
            icon={ChartNoAxesColumn}
          />

          <StatCard
            label="Racha actual"
            value={stats.currentStreak}
            icon={Flame}
            color="warning"
          />

          <StatCard
            label="Mejor racha"
            value={stats.bestStreak}
            icon={Award}
            color="warning"
          />
        </div>

        <p className="text-xs text-muted">
          Solo las partidas estándar se incluyen en
          las estadísticas competitivas.
        </p>
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-[360px_minmax(0,1fr)]">
        <AttributePerformance
          statistics={
            profile.attributeStatistics[category]
          }
        />

        <div className="min-w-0 space-y-3">
          <div className="flex flex-wrap gap-2">
            {([
              {
                id: 'all',
                label: 'Todas',
              },
              {
                id: 'standard',
                label: 'Estándar',
              },
              {
                id: 'custom',
                label: 'Personalizadas',
              },
            ] as const).map((option) => (
              <Button
                key={option.id}
                size="sm"
                variant={
                  historyFilter === option.id
                    ? 'primary'
                    : 'secondary'
                }
                aria-pressed={
                  historyFilter === option.id
                }
                onClick={() =>
                  setHistoryFilter(option.id)
                }
              >
                {option.label}
              </Button>
            ))}
          </div>

          <MatchHistory history={history} />
        </div>
      </div>

      {import.meta.env.DEV && (
        <div className="flex justify-center">
          <Link
            to={
              isPreview
                ? '/perfil'
                : '/perfil?preview=true'
            }
            className="text-xs text-electric-hover hover:underline"
          >
            {isPreview
              ? 'Ver perfil de invitado'
              : 'Ver perfil de demostración'}
          </Link>
        </div>
      )}
    </motion.section>
  )
}
