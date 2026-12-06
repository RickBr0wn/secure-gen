import { afterEach, describe, expect, it, vi } from 'vitest'
import { randomInt, randomItem } from '../random'

afterEach(() => {
  vi.restoreAllMocks()
})

/** Makes crypto.getRandomValues return the given raw uint32 values, in order. */
function queueRawValues(...values: number[]) {
  const spy = vi.spyOn(crypto, 'getRandomValues')
  for (const value of values) {
    spy.mockImplementationOnce(((array: Uint32Array) => {
      array[0] = value
      return array
    }) as typeof crypto.getRandomValues)
  }
  return spy
}

describe('randomInt', () => {
  it('always returns an integer from 0 to max - 1', () => {
    for (const max of [1, 2, 7, 88, 7772]) {
      for (let i = 0; i < 200; i++) {
        const value = randomInt(max)
        expect(Number.isInteger(value)).toBe(true)
        expect(value).toBeGreaterThanOrEqual(0)
        expect(value).toBeLessThan(max)
      }
    }
  })

  it('rejects raw values in the uneven tail and draws again', () => {
    // For max = 3, 2^32 % 3 = 1, so the limit is 2^32 - 1 and the raw value
    // 2^32 - 1 must be rejected rather than mapped to 0.
    const spy = queueRawValues(2 ** 32 - 1, 5)
    expect(randomInt(3)).toBe(5 % 3)
    expect(spy).toHaveBeenCalledTimes(2)
  })

  it('accepts the largest raw value below the limit', () => {
    const spy = queueRawValues(2 ** 32 - 2)
    expect(randomInt(3)).toBe((2 ** 32 - 2) % 3)
    expect(spy).toHaveBeenCalledTimes(1)
  })

  it('never rejects when max divides 2^32 evenly', () => {
    const spy = queueRawValues(2 ** 32 - 1)
    expect(randomInt(256)).toBe(255)
    expect(spy).toHaveBeenCalledTimes(1)
  })

  it('spreads values roughly evenly', () => {
    const counts = new Array(10).fill(0)
    for (let i = 0; i < 20000; i++) counts[randomInt(10)]++
    // Each bucket expects 2000; 1700 to 2300 is a very generous margin.
    counts.forEach(count => {
      expect(count).toBeGreaterThan(1700)
      expect(count).toBeLessThan(2300)
    })
  })

  it.each([0, -1, 1.5, Number.NaN, 2 ** 32 + 1])('throws for max = %s', max => {
    expect(() => randomInt(max)).toThrow(RangeError)
  })
})

describe('randomItem', () => {
  it('returns an element of the list', () => {
    const items = ['a', 'b', 'c']
    for (let i = 0; i < 50; i++) expect(items).toContain(randomItem(items))
  })

  it('works on strings, character by character', () => {
    expect('xyz').toContain(randomItem('xyz'))
  })
})
