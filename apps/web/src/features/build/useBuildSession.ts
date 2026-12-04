
import {
  useEffect,
  useRef,
  useState,
} from 'react'

import type {
  PublicMatchSnapshot,
  CreateCpuMatchRequest,
  PublicBotDifficulty,
  PublicMatchAction,
  BuildAttributeKey,
} from '@multinao/shared'

import {
  createCpuMatch,
  fetchMatchState,
  sendMatchAction,
  deleteMatchSession,
} from './build.api'

const ERROR_MESSAGES: Record<string, string> = {
  UNAUTHORIZED: 'La sesión ha expirado.',
  STALE_ROUND: 'La ronda ha cambiado.',
  STALE_CHARACTER: 'El personaje ha cambiado.',
  ROUND_EXPIRED: 'Se agotó el tiempo.',
  NO_REROLLS_AVAILABLE: 'No quedan rerolls.',
  ATTRIBUTE_ALREADY_ASSIGNED: 'El atributo ya está ocupado.',
  INVALID_REQUEST: 'Configuración inválida.',
  SESSION_LIMIT_REACHED: 'El servidor está ocupado.',
  'Failed to fetch': 'No se pudo conectar con el servidor.',
}

function getErrorMessage(error: unknown): string {
  const message = error instanceof Error
    ? error.message
    : 'UNKNOWN_ERROR'

  return ERROR_MESSAGES[message] ?? message
}

export function useBuildSession() {
  const [match, setMatch] =
    useState<PublicMatchSnapshot | null>(null)

  const [playerId, setPlayerId] =
    useState<string | null>(null)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [remaining, setRemaining] = useState(0)

  const tokenRef = useRef<string | null>(null)
  const busyRef = useRef(false)
  const mountedRef = useRef(true)
  const receivedAt = useRef(Date.now())

  function updateMatch(
    snapshot: PublicMatchSnapshot,
  ) {
    if (!mountedRef.current) return

    receivedAt.current = Date.now()
    setMatch(snapshot)
  }

  useEffect(() => {
    mountedRef.current = true

    return () => {
      mountedRef.current = false
    }
  }, [])

  async function start(
    username: string,
    difficulty: PublicBotDifficulty,
    settings?: CreateCpuMatchRequest['settings'],
  ) {
    if (busyRef.current) return

    busyRef.current = true
    setLoading(true)
    setError('')

    try {
      const previousToken = tokenRef.current

      if (previousToken) {
        await deleteMatchSession(previousToken)
          .catch(() => undefined)
      }

      const response = await createCpuMatch({
        username,
        difficulty,
        settings,
      })

      if (!mountedRef.current) {
        void deleteMatchSession(
          response.sessionToken,
        ).catch(() => undefined)

        return
      }

      tokenRef.current = response.sessionToken

      setPlayerId(response.playerId)
      updateMatch(response.match)
    } catch (cause) {
      if (mountedRef.current) {
        setError(getErrorMessage(cause))
      }
    } finally {
      busyRef.current = false

      if (mountedRef.current) {
        setLoading(false)
      }
    }
  }

  async function execute(
    action: PublicMatchAction,
  ) {
    const token = tokenRef.current

    if (!token || busyRef.current) return

    busyRef.current = true
    setLoading(true)
    setError('')

    try {
      const snapshot = await sendMatchAction(
        token,
        action,
      )

      updateMatch(snapshot)
    } catch (cause) {
      if (mountedRef.current) {
        setError(getErrorMessage(cause))
      }

      try {
        updateMatch(
          await fetchMatchState(token),
        )
      } catch {
        // Preserve the original error.
      }
    } finally {
      busyRef.current = false

      if (mountedRef.current) {
        setLoading(false)
      }
    }
  }

  const localPlayer = match?.players.find(
    (player) => player.id === playerId,
  )

  function assign(attribute: BuildAttributeKey) {
    if (
      !match?.round ||
      !localPlayer?.currentCharacterId
    ) {
      return
    }

    return execute({
      type: 'assign-character',
      attribute,
      roundNumber: match.round.number,
      characterId:
        localPlayer.currentCharacterId,
    })
  }

  function reroll() {
    if (
      !match?.round ||
      !localPlayer?.currentCharacterId
    ) {
      return
    }

    return execute({
      type: 'reroll',
      roundNumber: match.round.number,
      characterId:
        localPlayer.currentCharacterId,
    })
  }

  async function exit() {
    if (busyRef.current) return

    busyRef.current = true
    setLoading(true)

    const token = tokenRef.current
    tokenRef.current = null

    try {
      if (token) {
        await deleteMatchSession(token)
      }
    } catch {
      // Local exit is still allowed.
    } finally {
      busyRef.current = false

      if (mountedRef.current) {
        setMatch(null)
        setPlayerId(null)
        setError('')
        setRemaining(0)
        setLoading(false)
      }
    }
  }

  useEffect(() => {
    if (match?.status !== 'playing') return

    let cancelled = false

    const interval = window.setInterval(
      async () => {
        const token = tokenRef.current

        if (
          !token ||
          busyRef.current ||
          cancelled
        ) {
          return
        }

        busyRef.current = true

        try {
          const snapshot =
            await fetchMatchState(token)

          if (
            !cancelled &&
            tokenRef.current === token
          ) {
            updateMatch(snapshot)
          }
        } catch (cause) {
          if (!cancelled) {
            setError(getErrorMessage(cause))
          }
        } finally {
          busyRef.current = false
        }
      },
      500,
    )

    return () => {
      cancelled = true
      window.clearInterval(interval)
    }
  }, [match?.status, match?.id])

  useEffect(() => {
    if (!match?.round) {
      setRemaining(0)
      return
    }

    const round = match.round

    function updateTimer() {
      const elapsed =
        Date.now() - receivedAt.current

      const estimatedServerTime =
        match!.serverTime + elapsed

      setRemaining(
        Math.max(
          0,
          Math.ceil(
            (
              round.endsAt -
              estimatedServerTime
            ) / 1000,
          ),
        ),
      )
    }

    updateTimer()

    const timer = window.setInterval(
      updateTimer,
      100,
    )

    return () => window.clearInterval(timer)
  }, [match])

  return {
    match,
    playerId,
    localPlayer,
    remaining,
    loading,
    error,
    start,
    assign,
    reroll,
    exit,
  }
}
