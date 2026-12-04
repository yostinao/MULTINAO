
export type RandomIntegerGenerator = (
  maxExclusive: number,
) => number

const UINT32_RANGE = 2 ** 32

export function secureRandomInteger(
  maxExclusive: number,
): number {
  if (
    !Number.isSafeInteger(maxExclusive) ||
    maxExclusive <= 0 ||
    maxExclusive > UINT32_RANGE
  ) {
    throw new Error('INVALID_RANDOM_RANGE')
  }

  const limit =
    UINT32_RANGE -
    (UINT32_RANGE % maxExclusive)

  const buffer = new Uint32Array(1)

  let value: number

  do {
    globalThis.crypto.getRandomValues(buffer)
    value = buffer[0]
  } while (value >= limit)

  return value % maxExclusive
}

export function pickRandomItem<T>(
  items: readonly T[],
  random: RandomIntegerGenerator =
    secureRandomInteger,
): T | null {
  if (items.length === 0) {
    return null
  }

  const index = random(items.length)

  if (
    !Number.isInteger(index) ||
    index < 0 ||
    index >= items.length
  ) {
    throw new Error('INVALID_RANDOM_INDEX')
  }

  return items[index]
}
