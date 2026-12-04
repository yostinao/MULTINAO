
import { useState } from 'react'
import { useSearchParams } from 'react-router'

import {
  Trophy,
  RefreshCw,
  UserRound,
  CheckCircle2,
} from 'lucide-react'

import type {
  PublicBotDifficulty,
  CreateCpuMatchRequest,
  PublicMatchPlayer,
} from '@multinao/shared'

import {
  Button,
  Card,
  Badge,
} from '../../components/ui'

import {
  getCharacterById,
} from '../characters/data'

import {
  BUILD_ATTRIBUTES,
  ATTRIBUTE_LABELS,
  type BuildAttribute,
} from './build.types'

import CharacterRoulette from './CharacterRoulette'

import {
  useBuildSession,
} from './useBuildSession'

function CharacterPortrait({
  characterId,
}: {
  characterId?: string
}) {
  const character = characterId
    ? getCharacterById(characterId)
    : undefined

  const [failed, setFailed] = useState(false)

  return (
    <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-midnight">
      {character && !failed ? (
        <img
          src={character.portrait}
          alt={character.name}
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <UserRound
          size={20}
          className="text-muted"
        />
      )}
    </div>
  )
}

function BuildPanel({
  player,
  local,
  disabled,
  onAssign,
}: {
  player: PublicMatchPlayer
  local: boolean
  disabled: boolean
  onAssign: (attribute: BuildAttribute) => void
}) {
  const completed = Object.keys(
    player.assignments,
  ).length

  return (
    <Card className="min-w-0 space-y-2 p-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="truncate font-bold">
          {player.username}
        </h2>

        <Badge variant="primary">
          {local ? 'Tú' : 'CPU'}
        </Badge>
      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-midnight">
        <div
          className="h-full bg-electric transition-all"
          style={{
            width: `${completed / 7 * 100}%`,
          }}
        />
      </div>

      {BUILD_ATTRIBUTES.map((attribute) => {
        const characterId =
          player.assignments[attribute]

        const character = characterId
          ? getCharacterById(characterId)
          : undefined

        const selectable =
          local &&
          !disabled &&
          !characterId &&
          !player.roundCompleted

        return (
          <button
            key={attribute}
            type="button"
            disabled={!selectable}
            onClick={() => onAssign(attribute)}
            className={`
              flex w-full items-center gap-3
              rounded-lg border p-2 text-left
              transition-colors
              ${
                selectable
                  ? 'cursor-pointer border-electric/40 bg-electric/5 hover:border-electric hover:bg-electric/15'
                  : 'border-slate-custom bg-midnight/40'
              }
            `}
          >
            <CharacterPortrait
              key={characterId ?? attribute}
              characterId={characterId}
            />

            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-muted">
                {ATTRIBUTE_LABELS[attribute]}
              </p>

              <p className="truncate text-sm font-semibold">
                {character?.name ?? 'Sin asignar'}
              </p>
            </div>

            {character && (
              <CheckCircle2
                size={16}
                className="shrink-0 text-success"
              />
            )}
          </button>
        )
      })}

      <p className="text-center text-xs text-muted">
        {completed}/7 atributos
      </p>
    </Card>
  )
}

export default function LiveBuildPage() {
  const session = useBuildSession()
  const [params] = useSearchParams()
  const requested = params.get('difficulty')
  const cpuSettings: CreateCpuMatchRequest['settings'] = params.get('rules') === 'custom' ? { rules: 'custom', roundTime: Number(params.get('roundTime') ?? 30), rerolls: Number(params.get('rerolls') ?? 2) } : undefined

  const [username, setUsername] =
    useState('Jugador')

  const [difficulty, setDifficulty] =
    useState<PublicBotDifficulty>(requested === 'easy' || requested === 'hard' ? requested : 'normal')

  const {
    match,
    localPlayer,
    playerId,
    remaining,
    loading,
    error,
  } = session

  if (!match) {
    return (
      <div className="mx-auto flex max-w-lg flex-col gap-5 px-4 py-10">
        <h1 className="font-display text-3xl font-bold">
          Build contra CPU
        </h1>

        <Card className="space-y-5 p-6">
          <div className="space-y-2">
            <label htmlFor="live-username">
              Nombre
            </label>

            <input
              id="live-username"
              value={username}
              maxLength={24}
              onChange={(event) =>
                setUsername(event.target.value)
              }
              className="w-full rounded-control border border-slate-custom bg-midnight p-3"
            />
          </div>

          <div className="space-y-2">
            <p>Dificultad</p>

            <div className="grid grid-cols-3 gap-2">
              {([
                ['easy', 'Fácil'],
                ['normal', 'Normal'],
                ['hard', 'Difícil'],
              ] as const).map(([value, label]) => (
                <Button
                  key={value}
                  variant={
                    difficulty === value
                      ? 'primary'
                      : 'secondary'
                  }
                  onClick={() =>
                    setDifficulty(value)
                  }
                >
                  {label}
                </Button>
              ))}
            </div>
          </div>

          <p className="text-xs text-muted">
            {{
                easy: 'La CPU toma decisiones principalmente aleatorias.',
                normal: 'La CPU evalúa atributos y utiliza rerolls estratégicos.',
                hard: 'La CPU optimiza sus atributos y calcula el beneficio esperado de sus rerolls.',
            }[difficulty]}
            </p>

          {error && (
            <p role="alert" className="text-danger">
              {error}
            </p>
          )}

          <Button
            className="w-full"
            loading={loading}
            disabled={!username.trim()}
            onClick={() =>
              void session.start(
                username,
                difficulty,
                cpuSettings,
              )
            }
          >
            Iniciar partida
          </Button>
        </Card>
      </div>
    )
  }

  if (match.status === 'finished') {
    const result = match.result

    return (
      <div className="mx-auto max-w-4xl space-y-5 px-4 py-6">
        <Card className="space-y-3 p-6 text-center">
          <Trophy
            size={44}
            className="mx-auto text-gold"
          />

          <h1 className="font-display text-3xl font-bold">
            {match.outcome === 'victory'
              ? '¡Victoria!'
              : match.outcome === 'draw'
                ? 'Empate'
                : 'Derrota'}
          </h1>

          <div className="flex justify-center gap-8">
            {result?.players.map((player) => (
              <div key={player.playerId}>
                <p className="text-sm text-muted">
                  {player.username}
                </p>

                <p className="text-4xl font-bold">
                  {player.points}
                </p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="space-y-2 p-4">
          {BUILD_ATTRIBUTES.map((attribute) => {
            const comparison =
              result?.attributes.find(
                (item) =>
                  item.attribute === attribute,
              )

            return (
              <div
                key={attribute}
                className="grid grid-cols-3 gap-2 rounded-lg border border-slate-custom p-3"
              >
                <p className="text-sm font-semibold">
                  {ATTRIBUTE_LABELS[attribute]}
                </p>

                {match.players.map((player) => {
                  const characterId =
                    player.assignments[attribute]

                  const character = characterId
                    ? getCharacterById(characterId)
                    : undefined

                  const won =
                    comparison?.winnerIds.includes(
                      player.id,
                    )

                  return (
                    <p
                      key={player.id}
                      className={
                        won
                          ? 'text-sm font-bold text-success'
                          : 'text-sm text-muted'
                      }
                    >
                      {character?.name ?? '—'}
                      {won ? ' ✓' : ''}
                    </p>
                  )
                })}
              </div>
            )
          })}
        </Card>

        {error && (
          <p role="alert" className="text-danger">
            {error}
          </p>
        )}

        <div className="flex justify-center gap-3">
          <Button
            loading={loading}
            onClick={() =>
              void session.start(
                username,
                difficulty,
                cpuSettings,
              )
            }
          >
            <RefreshCw size={16} />
            Revancha
          </Button>

          <Button
            variant="secondary"
            disabled={loading}
            onClick={() => void session.exit()}
          >
            Salir
          </Button>
        </div>
      </div>
    )
  }

  const opponent = match.players.find(
    (player) => player.id !== playerId,
  )

  const currentCharacter =
    localPlayer?.currentCharacterId
      ? getCharacterById(
          localPlayer.currentCharacterId,
        ) ?? null
      : null

  return (
    <div className="live-build-page space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">
            Build
          </h1>

          <p className="text-xs text-muted">
            Partida real contra CPU
          </p>
        </div>

        <div className="text-center">
          <p className="text-sm font-semibold">
            Ronda {match.round?.number ?? 0}/7
          </p>

          <p
            className={`
              font-display text-3xl font-bold
              ${
                remaining <= 5
                  ? 'text-danger'
                  : 'text-electric-hover'
              }
            `}
          >
            {String(Math.floor(remaining / 60)).padStart(2, '0')}:{String(remaining % 60).padStart(2, '0')}
          </p>
        </div>

        <Button
          variant="ghost"
          disabled={loading}
          onClick={() => void session.exit()}
        >
          Salir
        </Button>
      </div>

      {error && (
        <p role="alert" className="text-center text-sm text-danger">
          {error}
        </p>
      )}

      <div className="live-build-arena">
        {localPlayer && (
          <BuildPanel
            player={localPlayer}
            local
            disabled={loading || remaining <= 0}
            onAssign={(attribute) =>
              void session.assign(attribute)
            }
          />
        )}

        <CharacterRoulette
          character={currentCharacter}
          rerolls={
            localPlayer?.remainingRerolls ?? 0
          }
          maxRerolls={match.settings.rerolls}
          waiting={localPlayer?.roundCompleted}
          onReroll={() => {
            if (!loading && remaining > 0) {
              void session.reroll()
            }
          }}
        />

        {opponent && (
          <BuildPanel
            player={opponent}
            local={false}
            disabled
            onAssign={() => undefined}
          />
        )}
      </div>
    </div>
  )
}
