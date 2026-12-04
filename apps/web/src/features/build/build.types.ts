
import {
  BUILD_ATTRIBUTE_KEYS,
  type BuildAttributeKey,
  type PublicCharacter,
} from '@multinao/shared'

export const BUILD_ATTRIBUTES =
  BUILD_ATTRIBUTE_KEYS

export type BuildAttribute =
  BuildAttributeKey

export const ATTRIBUTE_LABELS: Record<
  BuildAttribute,
  string
> = {
  strength: 'Fuerza',
  speed: 'Velocidad',
  endurance: 'Resistencia',
  intelligence: 'Inteligencia',
  combat: 'Combate',
  quirk: 'Quirk',
  quirkControl: 'Control del quirk',
}

export type BuildCharacter = PublicCharacter

export type BuildAssignments = Partial<
  Record<BuildAttribute, BuildCharacter>
>

export interface PlayerBuildData {
  id: string
  name: string
  isLocal: boolean
  isBot: boolean
  assignments: BuildAssignments
  team?: 'A' | 'B'
}
