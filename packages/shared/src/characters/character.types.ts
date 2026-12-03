
export const CHARACTER_CATEGORIES = [
  'student',
  'pro-hero',
  'villain',
  'independent',
  'other',
] as const

export type CharacterCategory =
  typeof CHARACTER_CATEGORIES[number]

export const CHARACTER_CATEGORY_LABELS: Record<
  CharacterCategory,
  string
> = {
  student: 'Estudiantes',
  'pro-hero': 'Héroes profesionales',
  villain: 'Villanos',
  independent: 'Independientes',
  other: 'Otros',
}

export interface PublicCharacter {
  id: string
  name: string
  aliases: string[]
  universeId: string
  category: CharacterCategory
  quirks: string[]
  portrait: string
  render: string
}
