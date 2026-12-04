
import type { ReactNode, CSSProperties } from 'react'

import PlayerBuild from './PlayerBuild'

import type {
  BuildAttribute,
  PlayerBuildData,
} from './build.types'

interface BuildArenaProps {
  localPlayer: PlayerBuildData
  opponents: PlayerBuildData[]
  roulette: ReactNode
  selectable: boolean
  onSelect: (attribute: BuildAttribute) => void
}

export default function BuildArena({
  localPlayer,
  opponents,
  roulette,
  selectable,
  onSelect,
}: BuildArenaProps) {
  const players = [localPlayer, ...opponents]
  const playerCount = players.length
  const leftCount = Math.floor(playerCount / 2)
  const rightCount = playerCount - leftCount

  const leftPlayers = players.slice(0, leftCount)
  const rightPlayers = players.slice(leftCount)

  const rouletteWidth = playerCount === 2
    ? 280
    : playerCount === 3
      ? 240
      : 210

  const style: CSSProperties = {
    '--arena-columns': `
      repeat(${leftCount}, minmax(0, 1fr))
      minmax(0, ${rouletteWidth}px)
      repeat(${rightCount}, minmax(0, 1fr))
    `,
  } as CSSProperties

  function renderPlayer(player: PlayerBuildData) {
    return (
      <div key={player.id} className="build-arena-player">
        <PlayerBuild
          player={player}
          compact
          selectable={player.isLocal && selectable}
          onSelect={player.isLocal ? onSelect : undefined}
        />
      </div>
    )
  }

  return (
    <div className="build-arena" style={style}>
      {leftPlayers.map(renderPlayer)}

      <div className="build-arena-roulette">
        {roulette}
      </div>

      {rightPlayers.map(renderPlayer)}
    </div>
  )
}
