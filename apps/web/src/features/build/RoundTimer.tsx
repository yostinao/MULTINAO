
import { Clock } from 'lucide-react'
import { cn } from '../../lib/cn'

interface RoundTimerProps {
  remaining: number
  total: number
  round: number
}

export default function RoundTimer({
  remaining,
  total,
  round,
}: RoundTimerProps) {
  const percentage = Math.min(
    100,
    Math.max(0, (remaining / total) * 100),
  )

  const minutes = Math.floor(remaining / 60)
  const seconds = remaining % 60

  const formattedTime =
    `${String(minutes).padStart(2, '0')}:` +
    String(seconds).padStart(2, '0')

  const urgent = remaining <= 5

  return (
    <div className="min-w-48 rounded-panel border border-slate-custom bg-navy p-3">
      <div className="flex items-center justify-between gap-5">
        <div>
          <p className="text-[10px] font-semibold tracking-wider text-muted">
            RONDA
          </p>

          <p className="font-display text-xl font-bold">
            {round}/7
          </p>
        </div>

        <div className="text-right">
          <p className="text-[10px] font-semibold tracking-wider text-muted">
            TIEMPO
          </p>

          <div
            className={cn(
              'flex items-center gap-2 font-display',
              'text-xl font-bold tabular-nums',
              urgent
                ? 'text-danger'
                : 'text-electric-hover',
            )}
          >
            <Clock size={17} />
            {formattedTime}
          </div>
        </div>
      </div>

      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-custom">
        <div
          className={cn(
            'h-full rounded-full transition-all duration-300',
            urgent ? 'bg-danger' : 'bg-electric',
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}
