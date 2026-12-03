
import { cn } from '../../lib/cn'

interface ProgressProps {
  value: number
  max?: number
  label?: string
  showValue?: boolean
  variant?: 'primary' | 'success' | 'warning' | 'danger' | 'special'
  className?: string
}

const variants = {
  primary: 'bg-electric',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  special: 'bg-special',
}

export default function Progress({
  value,
  max = 100,
  label,
  showValue = false,
  variant = 'primary',
  className,
}: ProgressProps) {
  const safeMax = Number.isFinite(max) && max > 0 ? max : 100
  const safeValue = Number.isFinite(value)
    ? Math.min(safeMax, Math.max(0, value))
    : 0

  const percentage = (safeValue / safeMax) * 100

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {(label || showValue) && (
        <div className="flex justify-between text-xs">
          <span className="text-muted">{label}</span>

          {showValue && (
            <span className="font-medium tabular-nums text-ice">
              {safeValue}/{safeMax}
            </span>
          )}
        </div>
      )}

      <div
        role="progressbar"
        aria-label={label || 'Progreso'}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={safeValue}
        className="h-2 overflow-hidden rounded-full bg-slate-custom"
      >
        <div
          className={cn(
            'h-full rounded-full transition-all duration-300',
            variants[variant],
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}
