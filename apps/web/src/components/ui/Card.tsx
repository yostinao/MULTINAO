
import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  interactive?: boolean
}

export default function Card({
  interactive = false,
  className,
  children,
  ...props
}: CardProps) {
  return (
    <div
      {...props}
      className={cn(
        'rounded-panel border border-slate-custom',
        'bg-navy p-5 shadow-panel',
        'transition-all duration-200',
        interactive && 'hover:border-electric/50 hover:bg-surface-hover',
        className,
      )}
    >
      {children}
    </div>
  )
}
