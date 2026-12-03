
import {
  BUILD_ATTRIBUTES,
} from '../build/build.types'

import type {
  AttributeStatistics,
  PlayerProfile,
  PlayerStatistics,
} from './profile.types'

function createAttributeStats(
  played: number,
  wins: number[],
): AttributeStatistics[] {
  return BUILD_ATTRIBUTES.map(
    (attribute, index) => ({
      attribute,
      played,
      wins: wins[index] ?? 0,
    }),
  )
}

export const EMPTY_STATISTICS: PlayerStatistics = {
  played: 0,
  wins: 0,
  losses: 0,
  draws: 0,
  currentStreak: 0,
  bestStreak: 0,
}

export const EMPTY_PROFILE: PlayerProfile = {
  id: 'guest',
  username: 'Invitado',
  isGuest: true,
  statistics: {
    human: { ...EMPTY_STATISTICS },
    cpu: { ...EMPTY_STATISTICS },
    mixed: { ...EMPTY_STATISTICS },
  },
  attributeStatistics: {
    human: createAttributeStats(0, []),
    cpu: createAttributeStats(0, []),
    mixed: createAttributeStats(0, []),
  },
  history: [],
}

export const PREVIEW_PROFILE: PlayerProfile = {
  id: 'preview-player',
  username: 'Jugador',
  isGuest: false,

  statistics: {
    human: {
      played: 48,
      wins: 30,
      losses: 15,
      draws: 3,
      currentStreak: 4,
      bestStreak: 8,
    },

    cpu: {
      played: 24,
      wins: 18,
      losses: 5,
      draws: 1,
      currentStreak: 3,
      bestStreak: 6,
    },

    mixed: {
      played: 12,
      wins: 7,
      losses: 4,
      draws: 1,
      currentStreak: 2,
      bestStreak: 4,
    },
  },

  attributeStatistics: {
    human: createAttributeStats(
      48,
      [35, 28, 25, 38, 29, 32, 22],
    ),

    cpu: createAttributeStats(
      24,
      [19, 17, 15, 20, 18, 16, 14],
    ),

    mixed: createAttributeStats(
      12,
      [8, 7, 6, 9, 7, 8, 5],
    ),
  },

  history: [
    {
      id: 'preview-1',
      universe: 'My Hero Academia',
      game: 'Build',
      format: '1v1',
      rules: 'standard',
      category: 'human',
      outcome: 'victory',
      participants: ['Jugador', 'Rival 1'],
      position: 1,
      points: 5,
      date: '2026-12-03T14:30:00-05:00',
    },
    {
      id: 'preview-2',
      universe: 'My Hero Academia',
      game: 'Build',
      format: '1v1',
      rules: 'standard',
      category: 'human',
      outcome: 'victory',
      participants: ['Jugador', 'Rival 2'],
      position: 1,
      points: 4,
      date: '2026-12-03T13:30:00-05:00',
    },
    {
      id: 'preview-3',
      universe: 'My Hero Academia',
      game: 'Build',
      format: '1v1',
      rules: 'standard',
      category: 'cpu',
      outcome: 'victory',
      participants: ['Jugador', 'CPU Normal'],
      position: 1,
      points: 6,
      date: '2026-12-02T18:00:00-05:00',
    },
    {
      id: 'preview-4',
      universe: 'My Hero Academia',
      game: 'Build',
      format: 'ffa4',
      rules: 'standard',
      category: 'mixed',
      outcome: 'defeat',
      participants: [
        'Jugador',
        'Rival 1',
        'CPU Normal',
        'CPU Difícil',
      ],
      position: 2,
      points: 12,
      date: '2026-12-02T17:00:00-05:00',
    },
    {
      id: 'preview-5',
      universe: 'My Hero Academia',
      game: 'Build',
      format: '1v1',
      rules: 'custom',
      category: 'cpu',
      outcome: 'draw',
      participants: ['Jugador', 'CPU Fácil'],
      position: 1,
      points: 3,
      date: '2026-12-02T16:00:00-05:00',
    },
  ],
}
