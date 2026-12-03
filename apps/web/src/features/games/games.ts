
export interface Game {
  id: string
  universeId: string
  name: string
  description: string
  image: string
  accent: string
  minPlayers: number
  maxPlayers: number
  supportsCPU: boolean
  supportsMultiplayer: boolean
  available: boolean
  path: string
}

export const games: Game[] = [
  {
    id: 'build',
    universeId: 'my-hero-academia',
    name: 'Build',
    description:
      'Construye al personaje definitivo combinando siete atributos de diferentes personajes y enfréntate a tus rivales.',
    image: '/images/games/build/cover.webp',
    accent: '#3B82F6',
    minPlayers: 2,
    maxPlayers: 4,
    supportsCPU: true,
    supportsMultiplayer: true,
    available: true,
    path: '/jugar/build',
  },
]

export function getGamesByUniverse(universeId: string) {
  return games.filter(
    (game) => game.universeId === universeId
  )
}

export function getGame(id: string) {
  return games.find((game) => game.id === id)
}
