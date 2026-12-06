import { describe, it, expect } from 'vitest'
import {
  crackTimeFromBits,
  entropyBits,
  scoreFromBits,
  settingsStrength,
} from '../settings-strength'
import { WORDLIST_SIZE } from '../generate-passphrase'
import { DEFAULT_OPTIONS, type PasswordOptions } from '../password-options'

const password = (overrides: Partial<PasswordOptions>): PasswordOptions => ({
  ...DEFAULT_OPTIONS,
  mode: 'password',
  ...overrides,
})

const passphrase = (overrides: Partial<PasswordOptions>): PasswordOptions => ({
  ...DEFAULT_OPTIONS,
  mode: 'passphrase',
  ...overrides,
})

describe('entropyBits', () => {
  it('uses length × log2(charset size) for passwords', () => {
    const lowercaseOnly = password({ length: 10, uppercase: false, numbers: false, symbols: false })
    expect(entropyBits(lowercaseOnly)).toBeCloseTo(10 * Math.log2(26))
  })

  it('grows when character types are added', () => {
    const fewer = entropyBits(password({ symbols: false }))
    const more = entropyBits(password({ symbols: true }))
    expect(more).toBeGreaterThan(fewer)
  })

  it('shrinks when look-alike characters are avoided', () => {
    const all = entropyBits(password({ avoidAmbiguous: false }))
    const avoided = entropyBits(password({ avoidAmbiguous: true }))
    expect(avoided).toBeLessThan(all)
  })

  it('uses words × log2(wordlist size) for passphrases', () => {
    const bits = entropyBits(passphrase({ wordCount: 4, addNumber: false }))
    expect(bits).toBeCloseTo(4 * Math.log2(WORDLIST_SIZE))
  })

  it('adds log2(100) bits for the appended number', () => {
    const without = entropyBits(passphrase({ addNumber: false }))
    const withNumber = entropyBits(passphrase({ addNumber: true }))
    expect(withNumber - without).toBeCloseTo(Math.log2(100))
  })

  it('ignores capitalisation and separator, which add no randomness', () => {
    const a = entropyBits(passphrase({ capitalize: true, separator: '-' }))
    const b = entropyBits(passphrase({ capitalize: false, separator: '' }))
    expect(a).toBe(b)
  })
})

describe('scoreFromBits', () => {
  it.each([
    [0, 0],
    [27.9, 0],
    [28, 1],
    [36, 2],
    [60, 3],
    [80, 4],
    [200, 4],
  ])('%d bits scores %d', (bits, score) => {
    expect(scoreFromBits(bits)).toBe(score)
  })
})

describe('crackTimeFromBits', () => {
  it('reports instant cracks for tiny entropy', () => {
    expect(crackTimeFromBits(1)).toBe('cracked instantly')
  })

  it('reports centuries for large entropy', () => {
    expect(crackTimeFromBits(128)).toBe('centuries to crack')
  })

  it('never gets faster as bits increase', () => {
    const order = [
      'cracked instantly',
      'seconds to crack',
      'minutes to crack',
      'hours to crack',
      'days to crack',
      'months to crack',
      'years to crack',
      'centuries to crack',
    ]
    let previous = 0
    for (let bits = 0; bits <= 128; bits++) {
      const rank = order.indexOf(crackTimeFromBits(bits))
      expect(rank).toBeGreaterThanOrEqual(previous)
      previous = rank
    }
  })
})

describe('settingsStrength', () => {
  it('rates the default settings as very strong', () => {
    const strength = settingsStrength(DEFAULT_OPTIONS)
    expect(strength.score).toBe(4)
    expect(strength.label).toBe('Very strong')
    expect(strength.crackTime).toBe('centuries to crack')
  })

  it('gives a 4-word passphrase an honest crack time of days, not centuries', () => {
    const strength = settingsStrength(passphrase({ wordCount: 4, addNumber: false }))
    expect(strength.label).toBe('Fair')
    expect(strength.crackTime).toBe('days to crack')
  })

  it('rates a short lowercase password as weak or worse', () => {
    const strength = settingsStrength(
      password({ length: 8, uppercase: false, numbers: false, symbols: false }),
    )
    expect(strength.score).toBeLessThanOrEqual(2)
  })
})
