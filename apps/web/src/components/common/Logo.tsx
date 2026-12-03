type LogoVariant = 'horizontal' | 'vertical' | 'icon'
type LogoSize = 'sm' | 'md' | 'lg' | 'xl'

interface LogoProps {
  variant?: LogoVariant
  size?: LogoSize
  className?: string
}

const sizes = {
  sm: {
    icon: 'h-7 w-7',
    text: 'text-base',
  },
  md: {
    icon: 'h-10 w-10',
    text: 'text-xl',
  },
  lg: {
    icon: 'h-16 w-16',
    text: 'text-3xl',
  },
  xl: {
    icon: 'h-28 w-28',
    text: 'text-4xl sm:text-6xl',
  },
}

export default function Logo({
  variant = 'horizontal',
  size = 'md',
  className = '',
}: LogoProps) {
  const isVertical = variant === 'vertical'
  const isIcon = variant === 'icon'

  return (
    <div
      className={`
        inline-flex items-center justify-center
        ${isVertical ? 'flex-col gap-5' : 'flex-row gap-3'}
        ${className}
      `}
      aria-label="MULTINAO"
    >
      <img
        src="/images/branding/logo.svg"
        alt=""
        aria-hidden="true"
        draggable={false}
        className={`${sizes[size].icon} shrink-0 object-contain`}
      />

      {!isIcon && (
        <span
          className={`
            ${sizes[size].text}
            font-display font-bold
            tracking-widest whitespace-nowrap
            text-ice
          `}
        >
          MULTI<span className="text-electric">NAO</span>
        </span>
      )}
    </div>
  )
}
