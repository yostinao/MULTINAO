
import { Check, Minus, UserRound } from 'lucide-react'
import { useState } from 'react'

import { cn } from '../../lib/cn'

import {
  ATTRIBUTE_LABELS,
  type BuildCharacter,
} from './build.types'

import type {
  BuildResult,
} from './results.types'

function Portrait({
  character,
}: {
  character?: BuildCharacter
}) {
  const [failed, setFailed] = useState(false)

  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-control bg-surface-active">
      {character && !failed ? (
        <img
          src={character.portrait}
          alt=""
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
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

export default function ResultsComparison({
  result,
}: {
  result: BuildResult
}) {
  const players = [...result.players].sort(
    (a, b) => Number(b.isLocal) - Number(a.isLocal),
  )

  return (
    <section className="rounded-panel border border-slate-custom bg-navy p-4">
      <div className="mb-4">
        <h2 className="text-xl font-bold">
          Comparación de atributos
        </h2>

        <p className="mt-1 text-xs text-muted">
          El color verde indica los ganadores de cada atributo.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-140 border-separate border-spacing-2">
          <thead>
            <tr>
              <th className="px-2 text-left text-xs font-medium text-muted">
                Atributo
              </th>

              {players.map((player) => (
                <th
                  key={player.id}
                  className={cn(
                    'px-2 pb-2 text-left text-sm',
                    player.isLocal
                      ? 'text-electric-hover'
                      : 'text-ice',
                  )}
                >
                  {player.name}

                  {player.team && (
                    <span className="block text-xs text-muted">
                      Equipo {player.team}
                    </span>
                  )}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {result.attributes.map((item) => (
              <tr key={item.attribute}>
                <th className="px-2 text-left text-xs font-medium text-muted">
                  {ATTRIBUTE_LABELS[item.attribute]}
                </th>

                {players.map((player) => {
                  const character =
                    player.assignments[item.attribute]

                  const won = item.winnerIds.includes(
                    player.id,
                  )

                  return (
                    <td key={player.id}>
                      <div
                        className={cn(
                          'flex min-h-14 items-center gap-2',
                          'rounded-control border p-2',
                          won
                            ? 'border-success/40 bg-success/10'
                            : 'border-slate-custom bg-midnight/50',
                        )}
                      >
                        <Portrait
                          key={character?.id ?? 'empty'}
                          character={character}
                        />

                        <span className="flex-1 text-xs font-medium">
                          {character?.name ?? 'Sin asignar'}
                        </span>

                        {won ? (
                          <Check
                            size={17}
                            className="shrink-0 text-success"
                            aria-label="Atributo ganado"
                          />
                        ) : (
                          <Minus
                            size={15}
                            className="shrink-0 text-muted/40"
                            aria-label="Atributo no ganado"
                          />
                        )}
                      </div>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
