
import type {
  BuildAttributeKey,
} from '@multinao/shared'

import type {
  EnginePlayer,
  EngineState,
} from '../engine/engine.types'

import {
  ENGINE_ATTRIBUTES,
} from '../engine/engine.constants'

import {
  requireCharacterStats,
} from '../../../data/characters/my-hero-academia'

import {
  getAvailableCharacterIds,
  getUniverseCharacterPool,
} from '../random/character-pool'

import {
  secureRandomInteger,
  pickRandomItem,
  type RandomIntegerGenerator,
} from '../random/random.utils'

export type BotDecision =
  | { type: 'reroll' }
  | {
      type: 'assign-character'
      attribute: BuildAttributeKey
    }

interface AttributeOption {
  attribute: BuildAttributeKey
  utility: number
}

type AttributeValues = Record<
  BuildAttributeKey,
  number
>

function getFreeAttributes(
  player: EnginePlayer,
): BuildAttributeKey[] {
  return ENGINE_ATTRIBUTES.filter(
    (attribute) =>
      player.assignments[attribute] === undefined,
  )
}

function getAttributeAverages(
  characterIds: readonly string[],
): AttributeValues {
  const totals: AttributeValues = {
    strength: 0,
    speed: 0,
    endurance: 0,
    intelligence: 0,
    combat: 0,
    quirk: 0,
    quirkControl: 0,
  }

  if (characterIds.length === 0) {
    return totals
  }

  for (const id of characterIds) {
    const stats = requireCharacterStats(id)

    for (const attribute of ENGINE_ATTRIBUTES) {
      totals[attribute] += stats[attribute]
    }
  }

  for (const attribute of ENGINE_ATTRIBUTES) {
    totals[attribute] /= characterIds.length
  }

  return totals
}

function evaluateCharacter(
  characterId: string,
  attributes: BuildAttributeKey[],
  averages: AttributeValues,
  reservationWeight: number,
): AttributeOption[] {
  const stats = requireCharacterStats(characterId)

  return attributes
    .map((attribute) => ({
      attribute,
      utility:
        stats[attribute] -
        averages[attribute] * reservationWeight,
    }))
    .sort((a, b) => b.utility - a.utility)
}

function easyDecision(
  player: EnginePlayer,
  attributes: BuildAttributeKey[],
  random: RandomIntegerGenerator,
): BotDecision {
  if (
    player.remainingRerolls > 0 &&
    random(100) < 12
  ) {
    return { type: 'reroll' }
  }

  return {
    type: 'assign-character',
    attribute: pickRandomItem(
      attributes,
      random,
    )!,
  }
}


function normalDecision(
  player: EnginePlayer,
  attributes: BuildAttributeKey[],
  alternatives: string[],
  random: RandomIntegerGenerator,
): BotDecision {
  const characterId =
    player.currentCharacterId!

  const averages =
    getAttributeAverages(alternatives)

  const options = evaluateCharacter(
    characterId,
    attributes,
    averages,
    attributes.length > 1 ? 0.25 : 0,
  )

  const best = options[0]

  const stats =
    requireCharacterStats(characterId)

  const bestValue = stats[best.attribute]

  const rerollThreshold =
    attributes.length <= 2 ? 55 : 40

  if (
    player.remainingRerolls > 0 &&
    alternatives.length > 0 &&
    bestValue < rerollThreshold
  ) {
    return { type: 'reroll' }
  }

  const selected =
    options.length > 1 &&
    random(100) < 20
      ? options[1]
      : best

  return {
    type: 'assign-character',
    attribute: selected.attribute,
  }
}

function hardDecision(
  player: EnginePlayer,
  attributes: BuildAttributeKey[],
  alternatives: string[],
): BotDecision {
  const characterId =
    player.currentCharacterId!

  const averages =
    getAttributeAverages(alternatives)

  const reservationWeight =
    attributes.length > 1 ? 0.65 : 0

  const options = evaluateCharacter(
    characterId,
    attributes,
    averages,
    reservationWeight,
  )

  const best = options[0]

  if (
    player.remainingRerolls > 0 &&
    alternatives.length > 0
  ) {
    const totalExpectedUtility =
      alternatives.reduce((sum, id) => {
        const bestAlternative =
          evaluateCharacter(
            id,
            attributes,
            averages,
            reservationWeight,
          )[0]

        return sum + bestAlternative.utility
      }, 0)

    const expectedUtility =
      totalExpectedUtility /
      alternatives.length

    const expectedImprovement =
      expectedUtility - best.utility

    const rerollCost =
      attributes.length === 1
        ? 0
        : Math.max(
            5,
            20 -
            (
              player.remainingRerolls /
              attributes.length
            ) * 15,
          )

    if (expectedImprovement > rerollCost) {
      return { type: 'reroll' }
    }
  }

  return {
    type: 'assign-character',
    attribute: best.attribute,
  }
}

export function decideBotAction(
  state: EngineState,
  player: EnginePlayer,
  random: RandomIntegerGenerator =
    secureRandomInteger,
): BotDecision | null {
  if (
    state.status !== 'playing' ||
    player.type !== 'bot' ||
    player.roundCompleted ||
    !player.currentCharacterId
  ) {
    return null
  }

  const attributes = getFreeAttributes(player)

  if (attributes.length === 0) {
    return null
  }

  if (player.difficulty === 'easy') {
    return easyDecision(
      player,
      attributes,
      random,
    )
  }

  const alternatives =
    getAvailableCharacterIds(
      getUniverseCharacterPool(
        state.settings.universeId,
      ),
      player.assignments,
      player.currentCharacterId,
    )

  if (player.difficulty === 'hard') {
    return hardDecision(
      player,
      attributes,
      alternatives,
    )
  }

 return normalDecision(
    player,
    attributes,
    alternatives,
    random,
    )
}
