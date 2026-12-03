
import {
  Trophy,
  ShieldX,
  Handshake,
  History,
} from 'lucide-react'

import {
  Badge,
  Card,
} from '../../components/ui'

import {
  FORMAT_LABELS,
} from '../rooms/room.types'

import type {
  MatchHistoryEntry,
} from './profile.types'

const outcomes = {
  victory: {
    label: 'Victoria',
    icon: Trophy,
    color: 'text-success bg-success/10',
  },
  defeat: {
    label: 'Derrota',
    icon: ShieldX,
    color: 'text-danger bg-danger/10',
  },
  draw: {
    label: 'Empate',
    icon: Handshake,
    color: 'text-muted bg-slate-custom/40',
  },
}

const categoryLabels = {
  human: 'Multijugador',
  cpu: 'Contra CPU',
  mixed: 'Mixta',
}

const dateFormatter = new Intl.DateTimeFormat('es-CO', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

export default function MatchHistory({
  history,
}: {
  history: MatchHistoryEntry[]
}) {
  return (
    <Card>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold">
          Historial de partidas
        </h2>

        <Badge>
          {history.length} partidas
        </Badge>
      </div>

      {history.length === 0 ? (
        <div className="flex min-h-48 flex-col items-center justify-center gap-3 text-center">
          <History
            size={36}
            className="text-muted/40"
          />

          <h3 className="font-semibold">
            Todavía no tienes partidas
          </h3>

          <p className="max-w-xs text-xs text-muted">
            Tus resultados aparecerán aquí cuando
            completes tus primeras partidas.
          </p>
        </div>
      ) : (
        <div className="mt-5 max-h-100 space-y-2 overflow-y-auto pr-1">
          {history.map((match) => {
            const outcome = outcomes[match.outcome]
            const Icon = outcome.icon

            return (
              <article
                key={match.id}
                className="
                  flex flex-wrap items-center gap-3
                  rounded-control border border-slate-custom
                  bg-midnight/50 p-3
                "
              >
                <div
                  className={`
                    flex h-10 w-10 shrink-0
                    items-center justify-center
                    rounded-control ${outcome.color}
                  `}
                >
                  <Icon size={20} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold">
                    {match.game}
                  </h3>

                  <p className="mt-1 text-xs text-muted">
                    {match.universe}
                  </p>

                  <p className="mt-1 text-[10px] text-muted">
                    {FORMAT_LABELS[match.format]} ·{' '}
                    {categoryLabels[match.category]}
                  </p>

                  <p className="mt-1 truncate text-[10px] text-muted">
                    {match.participants.join(', ')}
                  </p>
                </div>

                <div className="flex flex-col items-end gap-1">
                  <span
                    className={`text-sm font-bold ${outcome.color.split(' ')[0]}`}
                  >
                    {outcome.label}
                  </span>

                  <span className="text-xs text-muted">
                    {match.position}.º lugar · {match.points} pts
                  </span>

                  <Badge
                    variant={
                      match.rules === 'standard'
                        ? 'primary'
                        : 'special'
                    }
                  >
                    {match.rules === 'standard'
                      ? 'Estándar'
                      : 'Personalizada'}
                  </Badge>

                  <span className="text-[10px] text-muted">
                    {dateFormatter.format(new Date(match.date))}
                  </span>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </Card>
  )
}
