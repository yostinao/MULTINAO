
import {
  Bot,
  Crown,
  UserRoundPlus,
  X,
  CheckCircle2,
} from 'lucide-react'

import {
  Avatar,
  Badge,
  Button,
} from '../../components/ui'

import {
  DIFFICULTY_LABELS,
  type Difficulty,
  type RoomPlayer,
  type Team,
} from './room.types'

interface PlayerSlotProps {
  player?: RoomPlayer
  team?: Team
  canAddBot?: boolean
  canRemoveBot?: boolean
  onAddBot?: () => void
  onRemoveBot?: () => void
  onDifficultyChange?: (difficulty: Difficulty) => void
}

export default function PlayerSlot({
  player,
  team,
  canAddBot = true,
  canRemoveBot = true,
  onAddBot,
  onRemoveBot,
  onDifficultyChange,
}: PlayerSlotProps) {
  return (
    <article
      className="
        relative flex min-h-52 flex-col
        items-center justify-center gap-3
        rounded-panel border border-slate-custom
        bg-midnight/60 p-4 text-center
      "
    >
      {team && (
        <span
          className={`
            absolute left-3 top-3 rounded-full
            px-2 py-1 text-xs font-bold
            ${team === 'A'
              ? 'bg-electric/15 text-electric-hover'
              : 'bg-danger/15 text-danger'}
          `}
        >
          Equipo {team}
        </span>
      )}

      {player ? (
        <>
          {player.type === 'bot' && canRemoveBot && (
            <button
              type="button"
              aria-label={`Eliminar ${player.name}`}
              onClick={onRemoveBot}
              className="
                absolute right-3 top-3
                rounded-control p-1
                text-muted hover:bg-danger/10 hover:text-danger
              "
            >
              <X size={17} />
            </button>
          )}

          {player.type === 'bot' ? (
            <div
              className="
                flex h-16 w-16 items-center justify-center
                rounded-full border border-special/30
                bg-special/10 text-special
              "
            >
              <Bot size={30} />
            </div>
          ) : (
            <Avatar
              name={player.name}
              size="lg"
              online
            />
          )}

          <h3 className="font-bold">
            {player.name}
          </h3>

          {player.isHost ? (
            <Badge variant="warning">
              <Crown size={13} />
              Anfitrión
            </Badge>
          ) : (
            <Badge variant="success">
              <CheckCircle2 size={13} />
              Preparado
            </Badge>
          )}

          {player.type === 'bot' && (
            <select
              aria-label={`Dificultad de ${player.name}`}
              value={player.difficulty ?? 'normal'}
              onChange={(event) => {
                onDifficultyChange?.(
                  event.target.value as Difficulty,
                )
              }}
              className="
                w-full max-w-40 rounded-control
                border border-slate-custom
                bg-navy px-3 py-2 text-xs text-ice
              "
            >
              {Object.entries(DIFFICULTY_LABELS).map(
                ([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ),
              )}
            </select>
          )}
        </>
      ) : (
        <>
          <div
            className="
              flex h-16 w-16 items-center justify-center
              rounded-full border border-dashed
              border-slate-custom text-muted
            "
          >
            <UserRoundPlus size={28} />
          </div>

          <h3 className="text-sm font-semibold text-muted">
            Espacio disponible
          </h3>

          <p className="text-xs text-muted">
            Esperando jugador
          </p>

          {canAddBot && (
            <Button
              variant="secondary"
              size="sm"
              onClick={onAddBot}
            >
              <Bot size={15} />
              Añadir CPU
            </Button>
          )}
        </>
      )}
    </article>
  )
}
