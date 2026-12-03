
import {
  BicepsFlexed,
  Zap,
  Shield,
  Brain,
  Swords,
  Flame,
  Target,
} from 'lucide-react'

import {
  Card,
  Progress,
} from '../../components/ui'

import {
  ATTRIBUTE_LABELS,
} from '../build/build.types'

import type {
  AttributeStatistics,
} from './profile.types'

const icons = {
  strength: BicepsFlexed,
  speed: Zap,
  endurance: Shield,
  intelligence: Brain,
  combat: Swords,
  quirk: Flame,
  quirkControl: Target,
}

export default function AttributePerformance({
  statistics,
}: {
  statistics: AttributeStatistics[]
}) {
  return (
    <Card>
      <h2 className="text-xl font-bold">
        Rendimiento por atributo
      </h2>

      <p className="mt-2 text-xs leading-relaxed text-muted">
        Porcentaje de atributos ganados en tus partidas estándar.
      </p>

      <div className="mt-5 space-y-4">
        {statistics.map((item) => {
          const Icon = icons[item.attribute]

          const percentage = item.played > 0
            ? Math.round(
                (item.wins / item.played) * 100,
              )
            : 0

          return (
            <div
              key={item.attribute}
              className="flex items-center gap-3"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-midnight text-electric">
                <Icon size={18} />
              </div>

              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium">
                    {ATTRIBUTE_LABELS[item.attribute]}
                  </span>

                  <span className="text-xs font-semibold tabular-nums text-electric-hover">
                    {percentage}%
                  </span>
                </div>

                <Progress
                  value={percentage}
                  max={100}
                  variant="primary"
                />

                <p className="text-[10px] text-muted">
                  {item.wins} de {item.played} ganados
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
