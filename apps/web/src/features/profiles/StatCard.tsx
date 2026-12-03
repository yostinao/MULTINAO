
import type { LucideIcon } from 'lucide-react'
import { motion } from 'motion/react'

import { cn } from '../../lib/cn'

interface StatCardProps {
  label: string
  value: string | number
  icon: LucideIcon
  color?: 'primary' | 'success' | 'danger' | 'warning' | 'default'
}

const colors = {
  primary: 'text-electric-hover bg-electric/10',
  success: 'text-success bg-success/10',
  danger: 'text-danger bg-danger/10',
  warning: 'text-warning bg-warning/10',
  default: 'text-muted bg-slate-custom/40',
}

export default function StatCard({
  label,
  value,
  icon: Icon,
  color = 'primary',
}: StatCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="
        flex min-w-0 flex-col gap-3
        rounded-panel border border-slate-custom
        bg-navy p-4
      "
    >
      <div
        className={cn(
          'flex h-10 w-10 items-center justify-center rounded-control',
          colors[color],
        )}
      >
        <Icon size={21} />
      </div>

      <span className="font-display text-3xl font-bold tabular-nums">
        {value}
      </span>

      <span className="text-xs font-medium text-muted">
        {label}
      </span>
    </motion.article>
  )
}
