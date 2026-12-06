import { buildCharset } from './generate-password'
import { WORDLIST_SIZE } from './generate-passphrase'
import type { PasswordOptions } from './password-options'

export type StrengthScore = 0 | 1 | 2 | 3 | 4

export interface Strength {
  bits: number
  score: StrengthScore
  label: string
  crackTime: string
}

export const STRENGTH_LABELS = ['Very weak', 'Weak', 'Fair', 'Strong', 'Very strong'] as const

/**
 * Guesses per second assumed for the crack time: an offline attack by a GPU
 * rig against a fast hash. This is deliberately pessimistic, and it is the
 * same threat the score thresholds below are based on, so the label and the
 * crack time never contradict each other.
 */
export const GUESSES_PER_SECOND = 1e10

// Minimum bits of entropy for scores 1 to 4.
const SCORE_THRESHOLDS = [28, 36, 60, 80]

/**
 * How many bits of randomness the settings produce: log2 of the number of
 * possible results. Every result is equally likely, so this is exact.
 */
export function entropyBits(options: PasswordOptions): number {
  if (options.mode === 'passphrase') {
    const wordBits = options.wordCount * Math.log2(WORDLIST_SIZE)
    const numberBits = options.addNumber ? Math.log2(100) : 0
    return wordBits + numberBits
  }
  const charsetSize = buildCharset(options).length
  return options.length * Math.log2(charsetSize)
}

export function scoreFromBits(bits: number): StrengthScore {
  return SCORE_THRESHOLDS.filter(threshold => bits >= threshold).length as StrengthScore
}

const MINUTE = 60
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const MONTH = 30 * DAY
const YEAR = 365 * DAY
const CENTURY = 100 * YEAR

/** Average time to crack, as a short phrase such as "centuries to crack". */
export function crackTimeFromBits(bits: number): string {
  // On average an attacker searches half of the possibilities.
  const seconds = Math.pow(2, bits - 1) / GUESSES_PER_SECOND
  if (seconds < 1) return 'cracked instantly'
  if (seconds < MINUTE) return 'seconds to crack'
  if (seconds < HOUR) return 'minutes to crack'
  if (seconds < DAY) return 'hours to crack'
  if (seconds < MONTH) return 'days to crack'
  if (seconds < YEAR) return 'months to crack'
  if (seconds < CENTURY) return 'years to crack'
  return 'centuries to crack'
}

export function settingsStrength(options: PasswordOptions): Strength {
  const bits = entropyBits(options)
  const score = scoreFromBits(bits)
  return { bits, score, label: STRENGTH_LABELS[score], crackTime: crackTimeFromBits(bits) }
}
