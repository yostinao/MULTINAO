
import { useState } from 'react'
import { cn } from '../../lib/cn'

interface AvatarProps {
  name: string
  src?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  online?: boolean
  className?: string
}

const sizes = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-16 w-16 text-xl',
  xl: 'h-24 w-24 text-3xl',
}

export default function Avatar({
  name,
  src,
  size = 'md',
  online,
  className,
}: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string>()

  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join('')
    .toUpperCase() || '?'

  const showImage = src && failedSrc !== src

  return (
    <div
      role="img"
      aria-label={`${name}${online === undefined ? '' : online ? ', conectado' : ', desconectado'}`}
      className={cn(
        'relative inline-flex shrink-0',
        'items-center justify-center',
        'rounded-full border border-slate-custom',
        'bg-surface-active font-display font-bold',
        'text-electric-hover',
        sizes[size],
        className,
      )}
    >
      {showImage ? (
        <img
          src={src}
          alt=""
          onError={() => setFailedSrc(src)}
          className="h-full w-full rounded-full object-cover"
        />
      ) : (
        <span aria-hidden="true">{initials}</span>
      )}

      {online !== undefined && (
        <span
          aria-hidden="true"
          className={cn(
            'absolute bottom-0 right-0',
            'h-3 w-3 rounded-full border-2 border-navy',
            online ? 'bg-success' : 'bg-muted',
          )}
        />
      )}
    </div>
  )
}
