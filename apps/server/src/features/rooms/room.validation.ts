
import type {
  CreateRoomRequest,
  OnlineRoomSettings,
} from '@multinao/shared'

import {
  isValidEngineSettings,
} from '../build/validation/settings.validation'

export function isValidRoomUsername(
  value: unknown,
): value is string {
  return (
    typeof value === 'string' &&
    value.trim().length >= 1 &&
    value.trim().length <= 24
  )
}

export function isValidOnlineRoomSettings(
  value: unknown,
): value is OnlineRoomSettings {
  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value)
  ) {
    return false
  }

  const settings =
    value as OnlineRoomSettings

  if (settings.gameId !== 'build') {
    return false
  }

  return isValidEngineSettings({
    universeId: settings.universeId,
    format: settings.format,
    mode: 'online',
    rules: settings.rules,
    rounds: settings.rounds,
    roundTime: settings.roundTime,
    rerolls: settings.rerolls,
  })
}

export function isCreateRoomRequest(
  value: unknown,
): value is CreateRoomRequest {
  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value)
  ) {
    return false
  }

  const input =
    value as Record<string, unknown>

  return (
    isValidRoomUsername(input.username) &&
    isValidOnlineRoomSettings(input.settings)
  )
}
