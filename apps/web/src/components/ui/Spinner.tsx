
import { LoaderCircle } from 'lucide-react'
import { cn } from '../../lib/cn'

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  label?: string
  className?: string
}

const sizes = {
  sm: 'h-4 w-4',
  md: 'h-7 w-7',
  lg: 'h-12 w-12',
}

export default function Spinner({
  size = 'md',
  label = 'Cargando...',
  className,
}: SpinnerProps) {
  return (
    <div
      role="status"
      className={cn(
        'flex flex-col items-center justify-center gap-3',
        className,
      )}
    >
      <LoaderCircle
        aria-hidden="true"
        className={cn(
          'animate-spin text-electric',
          sizes[size],
        )}
      />

      <span className="text-xs text-muted">
        {label}
      </span>
    </div>
  )
}
