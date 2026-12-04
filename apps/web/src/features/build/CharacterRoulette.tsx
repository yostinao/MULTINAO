
import { useState } from 'react'

import {
  AnimatePresence,
  motion,
} from 'motion/react'

import {
  RefreshCw,
  UserRound,
  CheckCircle2,
} from 'lucide-react'

import {
  CHARACTER_CATEGORY_LABELS,
} from '@multinao/shared'

import {
  Button,
  Badge,
} from '../../components/ui'

import type {
  BuildCharacter,
} from './build.types'

interface CharacterRouletteProps {
  character: BuildCharacter | null
  rerolls: number
  maxRerolls: number
  finished?: boolean
  waiting?: boolean
  onReroll: () => void
}

function CharacterImage({
  character,
}: {
  character: BuildCharacter
}) {
  const [stage, setStage] = useState<
    'render' | 'portrait' | 'fallback'
  >('render')

  if (stage === 'fallback') {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <UserRound
          size={85}
          strokeWidth={0.8}
          className="text-electric/30"
        />
      </div>
    )
  }

  return (
    <img
      src={
        stage === 'render'
          ? character.render
          : character.portrait
      }
      alt={character.name}
      onError={() =>
        setStage(
          stage === 'render'
            ? 'portrait'
            : 'fallback',
        )
      }
      className="h-full w-full object-contain"
      draggable={false}
    />
  )
}

export default function CharacterRoulette({
  character,
  rerolls,
  maxRerolls,
  finished = false,
  waiting = false,
  onReroll,
}: CharacterRouletteProps) {
  return (
    <section className="flex min-w-0 flex-col items-center justify-center gap-3">
      <p className="text-center text-[10px] font-bold tracking-widest text-electric-hover">
        PERSONAJE ACTUAL
      </p>

      <div
        className="
          relative isolate w-full max-w-72
          overflow-hidden rounded-panel
          border-2 border-electric/50
          bg-navy shadow-glow
        "
      >
        <div
          aria-hidden="true"
          className="
            absolute inset-0 -z-10
            bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.2),transparent_75%)]
          "
        />

        <AnimatePresence mode="wait">
          {character && !finished ? (
            <motion.div
              key={character.id}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.18 }}
            >
              <div className="h-52 p-3 lg:h-[clamp(140px,27vh,280px)]">
                <CharacterImage
                  key={character.id}
                  character={character}
                />
              </div>

              <div className="space-y-2 border-t border-slate-custom bg-midnight/70 p-3 text-center">
                <h2 className="text-base font-bold leading-tight">
                  {character.name}
                </h2>

                <Badge variant="primary">
                  {
                    CHARACTER_CATEGORY_LABELS[
                      character.category
                    ]
                  }
                </Badge>

                <div className="border-t border-slate-custom pt-2">
                  <p className="text-[9px] font-bold tracking-widest text-muted">
                    QUIRK
                  </p>

                  <p
                    className="mt-1 truncate text-xs font-semibold text-ice"
                    title={character.quirks.join(', ')}
                  >
                    {
                      character.quirks[0] ??
                      'Desconocido'
                    }
                  </p>

                  {character.quirks.length > 1 && (
                    <p
                      className="mt-1 text-[10px] text-muted"
                      title={character.quirks.join(', ')}
                    >
                      +{character.quirks.length - 1} quirks registrados
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="finished"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex min-h-64 flex-col items-center justify-center gap-3 p-4 text-center"
            >
              <CheckCircle2
                size={48}
                className="text-success"
              />

              <h2 className="text-lg font-bold">
                {finished
                  ? 'Build completada'
                  : waiting ? 'Selección confirmada' : 'Sin personajes disponibles'}
              </h2>

              <p className="text-xs text-muted">
                {finished
                  ? 'Has asignado tus siete atributos.'
                  : waiting ? 'Esperando a los demás participantes.' : 'No quedan personajes disponibles.'}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <Button
        variant="secondary"
        className="w-full max-w-72"
        disabled={
          rerolls === 0 ||
          finished ||
          waiting ||
          !character
        }
        onClick={onReroll}
      >
        <RefreshCw size={16} />
        Reroll

        <span className="ml-auto text-electric-hover">
          {rerolls}/{maxRerolls}
        </span>
      </Button>

      <p className="max-w-60 text-center text-[11px] leading-relaxed text-muted">
        {finished
          ? 'Has completado la demostración.'
          : 'Selecciona un atributo libre para asignar este personaje.'}
      </p>
    </section>
  )
}
