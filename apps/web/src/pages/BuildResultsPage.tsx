
import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router'
import { motion } from 'motion/react'

import {
  Trophy,
  Shield,
  Handshake,
  RotateCcw,
  Users,
  Home,
  Clock,
} from 'lucide-react'

import { Badge } from '../components/ui'

import ResultsPodium from '../features/build/ResultsPodium'
import ResultsComparison from '../features/build/ResultsComparison'

import {
  createPreviewResult,
} from '../features/build/results.preview'

import type {
  MatchOutcome,
} from '../features/build/results.types'

import {
  FORMAT_LABELS,
} from '../features/rooms/room.types'

import {
  readRoomSettings,
} from '../features/rooms/room.utils'

const outcomes = {
  victory: {
    title: '¡VICTORIA!',
    description:
      'Has construido al mejor personaje.',
    icon: Trophy,
    color: 'text-gold',
    background: 'bg-gold/10',
  },
  defeat: {
    title: 'DERROTA',
    description:
      'Cada partida es una oportunidad para mejorar.',
    icon: Shield,
    color: 'text-danger',
    background: 'bg-danger/10',
  },
  draw: {
    title: 'EMPATE',
    description:
      'Los mejores jugadores han conseguido la misma puntuación.',
    icon: Handshake,
    color: 'text-silver',
    background: 'bg-silver/10',
  },
}

export default function BuildResultsPage() {
  const [params, setParams] = useSearchParams()

  const settings = readRoomSettings(params)

  const requestedOutcome = params.get('outcome')

  const outcome: MatchOutcome =
    requestedOutcome === 'defeat' ||
    requestedOutcome === 'draw'
      ? requestedOutcome
      : 'victory'

  const result = useMemo(
    () => createPreviewResult(
      settings.format,
      outcome,
    ),
    [settings.format, outcome],
  )

  const presentation = outcomes[result.outcome]
  const Icon = presentation.icon

  const gameParams = new URLSearchParams({
    mode: settings.mode,
    format: settings.format,
  })

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="
        mx-auto flex w-full max-w-360
        flex-1 flex-col gap-5
        px-4 py-6 sm:px-8
      "
    >
      <header className="flex flex-col items-center gap-3 text-center">
        <div className="flex flex-wrap justify-center gap-2">
          <Badge variant="success">
            My Hero Academia
          </Badge>

          <Badge variant="primary">
            Build
          </Badge>

          <Badge variant="warning">
            Demostración
          </Badge>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`
            flex h-20 w-20 items-center justify-center
            rounded-full
            ${presentation.background}
            ${presentation.color}
          `}
        >
          <Icon size={42} />
        </motion.div>

        <p className="text-xs font-semibold tracking-widest text-muted">
          PARTIDA FINALIZADA
        </p>

        <h1 className={`text-4xl font-bold tracking-wide sm:text-5xl ${presentation.color}`}>
          {presentation.title}
        </h1>

        <p className="text-sm text-muted">
          {presentation.description}
        </p>

        <div className="flex items-center gap-4 text-xs text-muted">
          <span>
            {FORMAT_LABELS[result.format]}
          </span>

          <span className="flex items-center gap-1">
            <Clock size={14} />
            {Math.floor(result.duration / 60)}m{' '}
            {result.duration % 60}s
          </span>
        </div>
      </header>

      <ResultsPodium players={result.players} />

      <ResultsComparison result={result} />

      <div className="mx-auto grid w-full max-w-180 gap-3 sm:grid-cols-3">
        <Link
          to={`/dev/build?${gameParams.toString()}`}
          className="flex min-h-12 items-center justify-center gap-2 rounded-control bg-electric px-4 text-sm font-bold text-midnight hover:bg-electric-hover"
        >
          <RotateCcw size={18} />
          Revancha
        </Link>

        <Link
          to={`/sala/PREV01?${gameParams.toString()}`}
          className="flex min-h-12 items-center justify-center gap-2 rounded-control border border-slate-custom bg-navy px-4 text-sm font-semibold hover:bg-surface-hover"
        >
          <Users size={18} />
          Volver a sala
        </Link>

        <Link
          to="/"
          className="flex min-h-12 items-center justify-center gap-2 rounded-control border border-slate-custom bg-navy px-4 text-sm font-semibold hover:bg-surface-hover"
        >
          <Home size={18} />
          Salir
        </Link>
      </div>

      {import.meta.env.DEV && (
        <div className="mx-auto flex flex-wrap items-center justify-center gap-3 rounded-panel border border-dashed border-slate-custom p-3">
          <label
            htmlFor="preview-outcome"
            className="text-xs text-muted"
          >
            Simular resultado:
          </label>

          <select
            id="preview-outcome"
            value={outcome}
            onChange={(event) => {
              const next = new URLSearchParams(params)

              next.set('outcome', event.target.value)

              setParams(next)
            }}
            className="rounded-control border border-slate-custom bg-navy px-3 py-2 text-sm"
          >
            <option value="victory">
              Victoria
            </option>

            <option value="defeat">
              Derrota
            </option>

            <option value="draw">
              Empate
            </option>
          </select>
        </div>
      )}

      <p className="text-center text-xs text-muted">
        Resultados de demostración. No afectan las estadísticas.
      </p>
    </motion.section>
  )
}
