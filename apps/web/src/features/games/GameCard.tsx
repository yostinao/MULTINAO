
import { useState } from 'react'
import { Link } from 'react-router'
import { motion } from 'motion/react'

import {
  Users,
  Bot,
  Play,
  Swords,
  Lock,
  Globe,
} from 'lucide-react'

import { Badge } from '../../components/ui'
import type { Game } from './games'

interface GameCardProps {
  game: Game
}

export default function GameCard({
  game,
}: GameCardProps) {
  const [imageFailed, setImageFailed] = useState(false)

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="
        group flex flex-col overflow-hidden
        rounded-panel border border-slate-custom
        bg-navy shadow-panel
        transition-all duration-300
        hover:border-electric/50
      "
    >
      <div
        className="
          relative isolate flex aspect-[16/8]
          items-center justify-center overflow-hidden
        "
        style={{
          background: `radial-gradient(ellipse, ${game.accent}30, #080D16)`,
        }}
      >
        {!imageFailed && (
          <img
            src={game.image}
            alt=""
            onError={() => setImageFailed(true)}
            className="
              absolute inset-0 -z-10
              h-full w-full object-cover
              transition-transform duration-700
              group-hover:scale-105
            "
          />
        )}

        {imageFailed && (
          <div
            className="
              relative flex h-28 w-28
              items-center justify-center
            "
          >
            <div
              className="absolute inset-0 rotate-45 rounded-3xl border"
              style={{ borderColor: `${game.accent}30` }}
            />

            <div
              className="absolute inset-3 rotate-45 rounded-2xl border"
              style={{ borderColor: `${game.accent}50` }}
            />

            <Swords
              size={56}
              strokeWidth={1.5}
              style={{ color: game.accent }}
            />
          </div>
        )}

        <div className="absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-navy to-transparent" />

        <div className="absolute left-4 top-4">
          <Badge
            variant={game.available ? 'success' : 'default'}
            dot
          >
            {game.available
              ? 'Disponible'
              : 'Próximamente'}
          </Badge>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h2 className="text-2xl font-bold uppercase tracking-wide">
          {game.name}
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-muted">
          {game.description}
        </p>

        <div className="my-5 flex flex-wrap gap-2">
          <Badge>
            <Users size={14} />
            {game.minPlayers}-{game.maxPlayers} jugadores
          </Badge>

          {game.supportsCPU && (
            <Badge variant="special">
              <Bot size={14} />
              CPU
            </Badge>
          )}

          {game.supportsMultiplayer && (
            <Badge variant="primary">
              <Globe size={14} />
              Online
            </Badge>
          )}
        </div>

        <div className="mt-auto border-t border-slate-custom pt-4">
          {game.available ? (
            <Link
              to={game.path}
              style={{ backgroundColor: game.accent }}
              className="
                flex min-h-12 w-full items-center
                justify-center gap-2 rounded-control
                font-bold text-midnight
                transition-all hover:brightness-110
                active:scale-[0.97]
              "
            >
              <Play size={18} />
              Jugar {game.name}
            </Link>
          ) : (
            <div className="flex min-h-12 items-center justify-center gap-2 text-sm text-muted">
              <Lock size={17} />
              No disponible
            </div>
          )}
        </div>
      </div>
    </motion.article>
  )
}
