
import { Link } from 'react-router'
import { motion } from 'motion/react'

import {
  ArrowLeft,
  Layers3,
  Lock,
} from 'lucide-react'

import { Badge } from '../components/ui'

import UniverseCard from '../features/universes/UniverseCard'
import { universes } from '../features/universes/universes'

export default function UniversesPage() {
  const availableCount = universes.filter(
    (universe) => universe.available
  ).length

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="
        mx-auto flex w-full max-w-360
        flex-1 flex-col justify-center
        gap-6 px-4 py-6 sm:px-8 lg:px-10
      "
    >
      <Link
        to="/"
        className="
          inline-flex w-fit items-center gap-2
          text-sm text-muted transition-colors
          hover:text-ice
        "
      >
        <ArrowLeft size={17} />
        Volver al inicio
      </Link>

      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-3 flex items-center gap-2 text-electric">
            <Layers3 size={19} />

            <span className="text-xs font-semibold tracking-widest">
              EXPLORA MULTINAO
            </span>
          </div>

          <h1
            aria-label="Universos"
            className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl"
          >
            Selecciona tu universo
          </h1>

          <p className="mt-3 text-sm text-muted sm:text-base">
            Elige tu mundo favorito y demuestra tus conocimientos.
          </p>
        </div>

        <Badge variant="primary">
          {availableCount}{' '}
          {availableCount === 1
            ? 'universo disponible'
            : 'universos disponibles'}
        </Badge>
      </header>

      <div className="grid gap-5">
        {universes.map((universe) => (
          <UniverseCard
            key={universe.id}
            universe={universe}
          />
        ))}
      </div>

      <div
        className="
          flex flex-col items-center justify-center
          gap-3 rounded-panel border
          border-dashed border-slate-custom
          bg-navy/30 px-6 py-6 text-center
        "
      >
        <div className="rounded-control bg-slate-custom/30 p-3">
          <Lock size={21} className="text-muted" />
        </div>

        <div>
          <h2 className="font-bold text-ice">
            Más universos próximamente
          </h2>

          <p className="mt-1 text-xs text-muted sm:text-sm">
            La aventura apenas comienza.
          </p>
        </div>
      </div>
    </motion.section>
  )
}
