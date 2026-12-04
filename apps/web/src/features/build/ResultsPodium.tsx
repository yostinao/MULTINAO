
import { motion } from 'motion/react'
import { Trophy, Medal, Bot } from 'lucide-react'

import { Avatar, Badge } from '../../components/ui'
import { cn } from '../../lib/cn'

import type {
  ResultPlayer,
} from './results.types'

interface ResultsPodiumProps {
  players: ResultPlayer[]
}

const positionColors: Record<number, string> = {
  1: 'text-gold border-gold/40 bg-gold/5',
  2: 'text-silver border-silver/30 bg-navy',
  3: 'text-bronze border-bronze/30 bg-navy',
  4: 'text-muted border-slate-custom bg-navy',
}

export default function ResultsPodium({
  players,
}: ResultsPodiumProps) {
  return (
    <div
      className={cn(
        'mx-auto grid w-full max-w-240 gap-3',
        players.length === 2
          ? 'grid-cols-2'
          : 'grid-cols-2 lg:grid-cols-4',
      )}
    >
      {players.map((player) => (
        <motion.article
          key={player.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={cn(
            'flex min-w-0 flex-col items-center',
            'gap-3 rounded-panel border p-4 text-center',
            positionColors[player.position] ??
              positionColors[4],
          )}
        >
          {player.position === 1 ? (
            <Trophy size={24} />
          ) : (
            <Medal size={24} />
          )}

          {player.isBot ? (
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-special/10 text-special">
              <Bot size={27} />
            </div>
          ) : (
            <Avatar
              name={player.name}
              size="lg"
            />
          )}

          <div className="w-full">
            <h2 className="truncate font-bold text-ice">
              {player.name}
            </h2>

            <div className="mt-2 flex flex-wrap justify-center gap-1">
              {player.isLocal && (
                <Badge variant="primary">
                  Tú
                </Badge>
              )}

              {player.team && (
                <Badge
                  variant={
                    player.team === 'A'
                      ? 'primary'
                      : 'danger'
                  }
                >
                  Equipo {player.team}
                </Badge>
              )}
            </div>
          </div>

          <span className="font-display text-3xl font-bold">
            {player.points}
          </span>

          <span className="text-xs text-muted">
            Puntos de partida
          </span>

          <div className="w-full border-t border-slate-custom pt-3 text-sm font-bold">
            {player.position}.º lugar
          </div>
        </motion.article>
      ))}
    </div>
  )
}
