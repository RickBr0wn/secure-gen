const UINT32_RANGE = 2 ** 32

/**
 * A cryptographically secure random integer from 0 to max - 1, with every
 * value exactly equally likely.
 *
 * `random % max` is slightly biased whenever 2^32 is not a multiple of max:
 * the lowest values get one extra chance. Rejection sampling removes the bias
 * by discarding the few raw values in that uneven tail and drawing again.
 */
export function randomInt(max: number): number {
  if (!Number.isInteger(max) || max < 1 || max > UINT32_RANGE) {
    throw new RangeError(`randomInt: max must be an integer from 1 to 2^32, got ${max}`)
  }
  // The largest multiple of max that fits in 2^32. Values at or above it are rejected.
  const limit = UINT32_RANGE - (UINT32_RANGE % max)
  const buffer = new Uint32Array(1)
  for (;;) {
    crypto.getRandomValues(buffer)
    if (buffer[0] < limit) return buffer[0] % max
  }
}

/** A uniformly random element of a non-empty list. */
export function randomItem<T>(items: ArrayLike<T>): T {
  return items[randomInt(items.length)]
}
