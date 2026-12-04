
import { useState } from 'react'

import {
  BicepsFlexed,
  Zap,
  Shield,
  Brain,
  Swords,
  Flame,
  Target,
  Plus,
  UserRound,
  Lock,
} from 'lucide-react'

import { motion } from 'motion/react'
import { cn } from '../../lib/cn'

import {
  ATTRIBUTE_LABELS,
  type BuildAttribute,
  type BuildCharacter,
} from './build.types'

const icons = {
  strength: BicepsFlexed,
  speed: Zap,
  endurance: Shield,
  intelligence: Brain,
  combat: Swords,
  quirk: Flame,
  quirkControl: Target,
}

interface AttributeSlotProps {
  attribute: BuildAttribute
  character?: BuildCharacter
  selectable?: boolean
  isLocal?: boolean
  compact?: boolean
  onSelect?: () => void
}

function CharacterPortrait({
  character,
  compact,
}: {
  character: BuildCharacter
  compact: boolean
}) {
  const [failed, setFailed] = useState(false)

  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center',
        'overflow-hidden rounded-control bg-surface-active',
        compact ? 'h-8 w-8' : 'h-10 w-10',
      )}
    >
      {failed ? (
        <UserRound size={18} className="text-muted" />
      ) : (
        <img
          src={character.portrait}
          alt=""
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
          draggable={false}
        />
      )}
    </div>
  )
}

export default function AttributeSlot({
  attribute,
  character,
  selectable = false,
  isLocal = false,
  compact = false,
  onSelect,
}: AttributeSlotProps) {
  const Icon = icons[attribute]

  const canSelect =
    selectable && isLocal && !character

  return (
    <motion.button
      type="button"
      disabled={!canSelect}
      onClick={onSelect}
      whileTap={canSelect ? { scale: 0.97 } : undefined}
      aria-label={
        `${ATTRIBUTE_LABELS[attribute]}: ` +
        (character
          ? character.name
          : canSelect
            ? 'Seleccionar'
            : 'Pendiente')
      }
      title={
        character
          ? `${ATTRIBUTE_LABELS[attribute]}: ${character.name}`
          : ATTRIBUTE_LABELS[attribute]
      }
      className={cn(
        'group flex w-full items-center',
        'rounded-control border text-left',
        'transition-colors duration-200',
        compact
          ? 'min-h-11 gap-2 p-1.5'
          : 'min-h-14 gap-3 p-2',
        character
          ? isLocal
            ? 'border-electric/30 bg-electric/10'
            : 'border-special/30 bg-special/10'
          : 'border-slate-custom bg-midnight/60',
        canSelect &&
          'hover:border-electric hover:bg-electric/10',
        !canSelect && 'cursor-default',
      )}
    >
      {character ? (
        <CharacterPortrait
          key={character.id}
          character={character}
          compact={compact}
        />
      ) : (
        <div
          className={cn(
            'flex shrink-0 items-center justify-center',
            'rounded-control border border-dashed',
            'border-slate-custom',
            compact ? 'h-8 w-8' : 'h-10 w-10',
            canSelect
              ? 'text-electric'
              : 'text-muted/50',
          )}
        >
          <Icon size={compact ? 16 : 20} />
        </div>
      )}

      <div className="min-w-0 flex-1">
        <p className="truncate text-[10px] font-medium text-muted">
          {ATTRIBUTE_LABELS[attribute]}
        </p>

        <p
          className={cn(
            'truncate text-xs font-semibold',
            character ? 'text-ice' : 'text-muted/70',
          )}
        >
          {character
            ? character.name
            : canSelect
              ? 'Seleccionar'
              : 'Pendiente'}
        </p>
      </div>

      {character ? (
        <Lock
          size={12}
          className="shrink-0 text-muted"
        />
      ) : canSelect ? (
        <Plus
          size={14}
          className="shrink-0 text-electric"
        />
      ) : null}
    </motion.button>
  )
}
