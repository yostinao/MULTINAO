
import { createCharacter } from './createCharacter'

export const INDEPENDENTS = [
  createCharacter({
    id: 'gentle-criminal',
    name: 'Gentle Criminal',
    aliases: ['Danjuro Tobita', 'Gentle'],
    category: 'independent',
    quirks: ['Elasticity'],
  }),

  createCharacter({
    id: 'la-brava',
    name: 'La Brava',
    aliases: ['Manami Aiba'],
    category: 'independent',
    quirks: ['Love'],
  }),

  createCharacter({
    id: 'lady-nagant',
    name: 'Lady Nagant',
    aliases: ['Kaina Tsutsumi'],
    category: 'independent',
    quirks: ['Rifle', 'Air Walk'],
  }),
]
