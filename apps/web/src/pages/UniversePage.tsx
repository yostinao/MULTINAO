
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { motion } from 'motion/react'

import {
  ArrowLeft,
  Gamepad2,
  Lock,
  Layers3,
} from 'lucide-react'

import { Badge } from '../components/ui'

import { getUniverse } from '../features/universes/universes'
import { getGamesByUniverse } from '../features/games/games'
import GameCard from '../features/games/GameCard'

import NotFoundPage from './NotFoundPage'

export default function UniversePage() {
  const { universeId } = useParams()

  const universe = getUniverse(universeId ?? '')

  if (!universe || !universe.available) {
    return <NotFoundPage />
  }

  return (
    <UniverseContent
      key={universe.id}
      universeId={universe.id}
    />
  )
}

function UniverseContent({
  universeId,
}: {
  universeId: string
}) {
  const universe = getUniverse(universeId)!
  const games = getGamesByUniverse(universeId)
  const [imageFailed, setImageFailed] = useState(false)

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="
        mx-auto flex w-full max-w-360
        flex-1 flex-col gap-6
        px-4 py-6 sm:px-8 lg:px-10
      "
    >
      <Link
        to="/universos"
        className="
          flex w-fit items-center gap-2
          text-sm text-muted
          transition-colors hover:text-ice
        "
      >
        <ArrowLeft size={18} />
        Todos los universos
      </Link>

      {/* Banner del universo */}

      <header
        className="
          relative isolate flex min-h-48
          items-center overflow-hidden
          rounded-panel border border-slate-custom
          p-6 sm:min-h-56 sm:p-10
        "
        style={{
          background: `linear-gradient(110deg, ${universe.accent}25, #080D16)`,
        }}
      >
        {!imageFailed && (
          <img
            src={universe.image}
            alt=""
            onError={() => setImageFailed(true)}
            className="absolute inset-0 -z-20 h-full w-full object-cover"
          />
        )}

        <div className="absolute inset-0 -z-10 bg-linear-to-r from-midnight/95 via-midnight/70 to-transparent" />

        <div>
          <div
            className="mb-3 flex items-center gap-2 text-xs font-semibold tracking-widest"
            style={{ color: universe.accent }}
          >
            <Layers3 size={17} />
            UNIVERSO
          </div>

          <h1 className="text-3xl font-bold sm:text-5xl">
            {universe.name}
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
            {universe.description}
          </p>

          <div className="mt-4">
            <Badge variant="success">
              <Gamepad2 size={15} />
              {games.filter((game) => game.available).length}{' '}
              minijuego disponible
            </Badge>
          </div>
        </div>
      </header>

      {/* Biblioteca de minijuegos */}

      <section className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold">
            Minijuegos
          </h2>

          <p className="mt-1 text-sm text-muted">
            Selecciona un desafío para comenzar.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {games.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}

          <div
            className="
              flex min-h-72 flex-col items-center
              justify-center gap-4 rounded-panel
              border border-dashed border-slate-custom
              bg-navy/30 p-6 text-center
            "
          >
            <div className="rounded-panel bg-slate-custom/30 p-5">
              <Lock size={32} className="text-muted" />
            </div>

            <div>
              <h3 className="font-display text-lg font-bold">
                Próximamente
              </h3>

              <p className="mt-2 max-w-xs text-sm text-muted">
                Nuevos desafíos llegarán a este universo.
              </p>
            </div>
          </div>
        </div>
      </section>
    </motion.section>
  )
}
