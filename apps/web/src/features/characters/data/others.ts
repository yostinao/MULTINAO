
import { createCharacter } from './createCharacter'

export const OTHERS = [
  createCharacter({
    id: 'mei-hatsume',
    name: 'Mei Hatsume',
    aliases: ['Hatsume'],
    category: 'other',
    quirks: ['Zoom'],
  }),

  createCharacter({
    id: 'nezu',
    name: 'Nezu',
    aliases: ['Principal Nezu', 'Nedzu'],
    category: 'other',
    quirks: ['High Specs'],
  }),

  createCharacter({
    id: 'eri',
    name: 'Eri',
    category: 'other',
    quirks: ['Rewind'],
  }),

  createCharacter({
    id: 'yoichi-shigaraki',
    name: 'Yoichi Shigaraki',
    aliases: ['First User'],
    category: 'other',
    quirks: ['One For All'],
  }),
]
