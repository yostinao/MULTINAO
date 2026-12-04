
import { Bot, UserRound } from 'lucide-react'

import { Badge, Progress } from '../../components/ui'
import { cn } from '../../lib/cn'

import AttributeSlot from './AttributeSlot'

import {
  BUILD_ATTRIBUTES,
  type BuildAttribute,
  type PlayerBuildData,
} from './build.types'

interface PlayerBuildProps {
  player: PlayerBuildData
  selectable?: boolean
  compact?: boolean
  onSelect?: (attribute: BuildAttribute) => void
}

export default function PlayerBuild({
  player,
  selectable = false,
  compact = false,
  onSelect,
}: PlayerBuildProps) {
  const completed = Object.keys(
    player.assignments,
  ).length

  const Icon = player.isBot ? Bot : UserRound

  return (
    <section
      className={cn(
        'min-w-0 rounded-panel border bg-navy',
        compact ? 'p-2' : 'p-3',
        player.isLocal
          ? 'border-electric/40'
          : 'border-slate-custom',
      )}
    >
      <header className="mb-2 flex flex-wrap items-center gap-2">
        <div
          className={cn(
            'flex shrink-0 items-center justify-center rounded-control',
            compact ? 'h-8 w-8' : 'h-10 w-10',
            player.isLocal
              ? 'bg-electric/15 text-electric'
              : 'bg-special/15 text-special',
          )}
        >
          <Icon size={compact ? 17 : 22} />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-bold">
            {player.name}
          </h2>

          <p className="text-[10px] text-muted">
            {completed}/7 atributos
          </p>
        </div>

        {player.isLocal && !compact && (
          <Badge variant="primary">Tú</Badge>
        )}

        {player.team && (
          <Badge
            variant={
              player.team === 'A'
                ? 'primary'
                : 'danger'
            }
            className="px-2 text-[10px]"
          >
            Equipo {player.team}
          </Badge>
        )}
      </header>

      <Progress
        value={completed}
        max={7}
        variant={
          player.isLocal ? 'primary' : 'special'
        }
        className="mb-2"
      />

      <div className={compact ? 'space-y-1' : 'space-y-1.5'}>
        {BUILD_ATTRIBUTES.map((attribute) => (
          <AttributeSlot
            key={attribute}
            attribute={attribute}
            character={player.assignments[attribute]}
            selectable={selectable}
            isLocal={player.isLocal}
            compact={compact}
            onSelect={() => onSelect?.(attribute)}
          />
        ))}
      </div>
    </section>
  )
}
