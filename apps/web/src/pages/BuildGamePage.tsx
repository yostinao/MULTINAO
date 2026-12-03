
import { useEffect, useReducer, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { motion } from 'motion/react'

import {
  ArrowLeft,
  RotateCcw,
  Swords,
} from 'lucide-react'

import { Badge, Button } from '../components/ui'

import BuildArena from '../features/build/BuildArena'
import CharacterRoulette from '../features/build/CharacterRoulette'
import RoundTimer from '../features/build/RoundTimer'

import {
  BUILD_ATTRIBUTES,
  type BuildAttribute,
  type BuildAssignments,
  type BuildCharacter,
  type PlayerBuildData,
} from '../features/build/build.types'

import {
  getPreviewCharacter,
} from '../features/build/build.preview'

import {
  readRoomSettings,
  getRoomCapacity,
} from '../features/rooms/room.utils'

interface PreviewState {
  assignments: BuildAssignments
  character: BuildCharacter | null
  remaining: number
  rerolls: number
  roundTime: number
  maxRerolls: number
}

type PreviewAction =
  | {
      type: 'assign'
      attribute: BuildAttribute
      characterId: string
      nextCharacter: BuildCharacter | null
    }
  | {
      type: 'reroll'
      previousCharacterId: string
      character: BuildCharacter
    }
  | { type: 'tick' }

function createInitialState(): PreviewState {
  return {
    assignments: {},
    character: getPreviewCharacter({}),
    remaining: 30,
    rerolls: 2,
    roundTime: 30,
    maxRerolls: 2,
  }
}

function previewReducer(
  state: PreviewState,
  action: PreviewAction,
): PreviewState {
  switch (action.type) {
    case 'assign': {
      if (
        !state.character ||
        state.character.id !== action.characterId ||
        state.assignments[action.attribute]
      ) {
        return state
      }

      const assignments = {
        ...state.assignments,
        [action.attribute]: state.character,
      }

      const finished =
        Object.keys(assignments).length === 7

      return {
        ...state,
        assignments,
        character: finished
          ? null
          : action.nextCharacter,
        remaining: finished ? 0 : state.roundTime,
      }
    }

    case 'reroll': {
      if (
        state.rerolls <= 0 ||
        !state.character ||
        state.character.id !== action.previousCharacterId ||
        state.remaining <= 0
      ) {
        return state
      }

      return {
        ...state,
        character: action.character,
        rerolls: state.rerolls - 1,
      }
    }

    case 'tick': {
      if (!state.character) return state

      return {
        ...state,
        remaining: Math.max(0, state.remaining - 1),
      }
    }
  }
}

function PreviewGame({
  onRestart,
}: {
  onRestart: () => void
}) {
  const [params] = useSearchParams()

  const settings = readRoomSettings(params)
  const capacity = getRoomCapacity(settings.format)

  const [state, dispatch] = useReducer(
    previewReducer,
    undefined,
    createInitialState,
  )

  const completed =
    Object.keys(state.assignments).length

  const finished = completed === 7

  function assign(attribute: BuildAttribute) {
    if (
      !state.character ||
      state.remaining <= 0 ||
      state.assignments[attribute]
    ) {
      return
    }

    const assignments = {
      ...state.assignments,
      [attribute]: state.character,
    }

    dispatch({
      type: 'assign',
      attribute,
      characterId: state.character.id,
      nextCharacter: getPreviewCharacter(assignments),
    })
  }

  function reroll() {
    if (
      state.rerolls <= 0 ||
      !state.character ||
      state.remaining <= 0
    ) {
      return
    }

    const character = getPreviewCharacter(
      state.assignments,
      state.character.id,
    )

    if (character) {
      dispatch({
        type: 'reroll',
        previousCharacterId: state.character.id,
        character,
      })
    }
  }

  useEffect(() => {
    if (finished || !state.character) return

    const interval = window.setInterval(() => {
      dispatch({ type: 'tick' })
    }, 1000)

    return () => window.clearInterval(interval)
  }, [finished, completed, state.character?.id && !finished])

  useEffect(() => {
    if (
      finished ||
      state.remaining > 0 ||
      !state.character
    ) {
      return
    }

    const timer = window.setTimeout(() => {
      const freeAttributes = BUILD_ATTRIBUTES.filter(
        (attribute) => !state.assignments[attribute],
      )

      if (freeAttributes.length === 0) return

      const attribute = freeAttributes[
        Math.floor(Math.random() * freeAttributes.length)
      ]

      const assignments = {
        ...state.assignments,
        [attribute]: state.character!,
      }

      dispatch({
        type: 'assign',
        attribute,
        characterId: state.character!.id,
        nextCharacter: getPreviewCharacter(assignments),
      })
    }, 0)

    return () => window.clearTimeout(timer)
  }, [
    finished,
    state.remaining,
    state.character,
    state.assignments,
  ])

  const localPlayer: PlayerBuildData = {
    id: 'local-player',
    name: 'Invitado',
    isLocal: true,
    isBot: false,
    assignments: state.assignments,
    team: settings.format === '2v2' ? 'A' : undefined,
  }

  const opponents: PlayerBuildData[] = Array.from(
    { length: capacity - 1 },
    (_, index) => ({
      id: `opponent-${index}`,
      name: settings.mode === 'cpu'
        ? 'CPU'
        : `Jugador ${index + 2}`,
      isLocal: false,
      isBot: settings.mode === 'cpu',
      assignments: {},
      team: settings.format === '2v2'
        ? index === 0 ? 'A' : 'B'
        : undefined,
    }),
  )

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="
        mx-auto flex w-full max-w-400
        flex-1 flex-col gap-3
        px-3 py-3 lg:px-5
      "
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Link
            to="/jugar/build"
            aria-label="Volver"
            className="rounded-control p-2 text-muted hover:bg-navy hover:text-ice"
          >
            <ArrowLeft size={20} />
          </Link>

          <div>
            <div className="flex items-center gap-2">
              <Swords size={19} className="text-electric" />

              <h1 className="text-xl font-bold tracking-widest">
                BUILD
              </h1>
            </div>

            <p className="text-[10px] text-muted">
              My Hero Academia
            </p>
          </div>
        </div>

        <RoundTimer
          remaining={state.remaining}
          total={state.roundTime}
          round={Math.min(completed + 1, 7)}
        />

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="warning">
            Demostración
          </Badge>

          <Button
            variant="ghost"
            size="sm"
            onClick={onRestart}
          >
            <RotateCcw size={15} />
            Reiniciar demostración
          </Button>
        </div>
      </header>

      <BuildArena
        localPlayer={localPlayer}
        opponents={opponents}
        selectable={!finished && state.remaining > 0}
        onSelect={assign}
        roulette={
          <CharacterRoulette
            character={state.character}
            rerolls={state.rerolls}
            maxRerolls={state.maxRerolls}
            finished={finished}
            onReroll={reroll}
          />
        }
      />

      <p className="text-center text-[10px] text-muted">
        Demostración local. Los rivales todavía no
        realizan selecciones.
      </p>
    </motion.section>
  )
}

export default function BuildGamePage() {
  const [session, setSession] = useState(0)

  return (
    <PreviewGame
      key={session}
      onRestart={() =>
        setSession((previous) => previous + 1)
      }
    />
  )
}
