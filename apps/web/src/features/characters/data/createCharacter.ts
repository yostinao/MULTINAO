
import type {
  PublicCharacter,
  CharacterCategory,
} from '@multinao/shared'

interface CharacterInput {
  id: string
  name: string
  aliases?: string[]
  category: CharacterCategory
  quirks: string[]
}

export function createCharacter({
  id,
  name,
  aliases = [],
  category,
  quirks,
}: CharacterInput): PublicCharacter {
  const universeId = 'my-hero-academia'

  const imagePath =
    `/images/characters/${universeId}/${id}`

  return {
    id,
    name,
    aliases,
    universeId,
    category,
    quirks,
    portrait: `${imagePath}/portrait.webp`,
    render: `${imagePath}/render.webp`,
  }
}
