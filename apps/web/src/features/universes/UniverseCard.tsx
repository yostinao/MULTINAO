
import { useState } from 'react'
import { Link } from 'react-router'
import { motion } from 'motion/react'
import { ArrowRight, Gamepad2, Lock } from 'lucide-react'

import { Badge } from '../../components/ui'
import type { Universe } from './universes'

interface UniverseCardProps {
  universe: Universe
}

export default function UniverseCard({
  universe,
}: UniverseCardProps) {
  const [imageFailed, setImageFailed] = useState(false)

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="
        group relative isolate overflow-hidden
        rounded-panel border border-slate-custom
        bg-navy shadow-panel
        transition-all duration-300
        hover:border-electric/40
      "
    >
      <div
        className="
          relative isolate flex min-h-64
          items-end overflow-hidden p-6
          sm:min-h-80 sm:p-8 lg:p-10
        "
        style={{
          background: `linear-gradient(120deg, ${universe.accent}25, #111827 65%)`,
        }}
      >
        {!imageFailed && (
          <img
            src={universe.image}
            alt=""
            onError={() => setImageFailed(true)}
            className="
              absolute inset-0 -z-20
              h-full w-full object-cover
              transition-transform duration-700
              group-hover:scale-105
            "
          />
        )}

        {imageFailed && (
          <span
            aria-hidden="true"
            className="
              absolute right-4 top-1/2 -z-20
              -translate-y-1/2 font-display
              text-[100px] font-bold italic
              opacity-10 sm:text-[180px]
            "
            style={{ color: universe.accent }}
          >
            MHA
          </span>
        )}

        <div
          aria-hidden="true"
          className="
            absolute inset-0 -z-10
            bg-linear-to-r
            from-midnight/95 via-midnight/75
            to-transparent
          "
        />

        <div className="max-w-xl">
          <Badge
            variant={universe.available ? 'success' : 'default'}
            dot
          >
            {universe.available ? 'Disponible' : 'Próximamente'}
          </Badge>

          <h2 className="mt-4 text-3xl font-bold sm:text-4xl lg:text-5xl">
            {universe.name}
          </h2>

          <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted sm:text-base">
            {universe.description}
          </p>

          <div className="mt-5 flex items-center gap-2 text-sm text-muted">
            <Gamepad2 size={18} />
            {universe.gamesCount}{' '}
            {universe.gamesCount === 1
              ? 'minijuego disponible'
              : 'minijuegos disponibles'}
          </div>

          {universe.available ? (
            <Link
              to={`/universos/${universe.id}`}
              style={{ backgroundColor: universe.accent }}
              className="
                mt-6 inline-flex min-h-12
                items-center justify-center gap-3
                rounded-control px-6
                text-sm font-bold text-midnight
                transition-all hover:brightness-110
                active:scale-[0.97]
              "
            >
              Explorar universo
              <ArrowRight size={18} />
            </Link>
          ) : (
            <div className="mt-6 inline-flex items-center gap-2 text-sm text-muted">
              <Lock size={17} />
              No disponible
            </div>
          )}
        </div>
      </div>
    </motion.article>
  )
}
