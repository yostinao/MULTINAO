
import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

type BadgeVariant =
  | 'default'
  | 'primary'
  | 'success'
  | 'danger'
  | 'warning'
  | 'special'

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
  dot?: boolean
}

const variants = {
  default: 'bg-slate-custom/60 text-muted',
  primary: 'bg-electric/15 text-electric-hover',
  success: 'bg-success/15 text-success',
  danger: 'bg-danger/15 text-danger',
  warning: 'bg-warning/15 text-warning',
  special: 'bg-special/15 text-purple-300',
}

export default function Badge({
  variant = 'default',
  dot = false,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      {...props}
      className={cn(
        'inline-flex items-center gap-2',
        'rounded-full px-3 py-1',
        'text-xs font-medium',
        variants[variant],
        className,
      )}
    >
      {dot && (
        <span
          aria-hidden="true"
          className="h-2 w-2 shrink-0 rounded-full bg-current"
        />
      )}

      {children}
    </span>
  )
}
