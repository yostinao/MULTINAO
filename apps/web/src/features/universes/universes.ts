
export interface Universe {
  id: string
  name: string
  description: string
  image: string
  accent: string
  gamesCount: number
  available: boolean
}

export const universes: Universe[] = [
  {
    id: 'my-hero-academia',
    name: 'My Hero Academia',
    description:
      'Héroes, villanos, quirks y batallas legendarias. Demuestra cuánto sabes del mundo de los héroes.',
    image:
      '/images/universes/my-hero-academia/banner.webp',
    accent: '#22C55E',
    gamesCount: 1,
    available: true,
  },
]

export function getUniverse(id: string) {
  return universes.find((universe) => universe.id === id)
}
