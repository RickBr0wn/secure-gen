import zxcvbn from 'zxcvbn'

const LOWERCASE = 'abcdefghijklmnopqrstuvwxyz'
const SPECIALS = '!@#$%^&*()_+-=[]{}|;:,.<>?'
const CAPITALS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const NUMERICS = '0123456789'
const AMBIGUOUS = '0O1lI'

export interface CharsetOptions {
  uppercase: boolean
  numbers: boolean
  symbols: boolean
  avoidAmbiguous: boolean
}

/** The characters a password can be drawn from. Also used to measure strength. */
export function buildCharset({ uppercase, numbers, symbols, avoidAmbiguous }: CharsetOptions): string {
  let charset = LOWERCASE
  if (symbols) charset += SPECIALS
  if (uppercase) charset += CAPITALS
  if (numbers) charset += NUMERICS
  if (avoidAmbiguous) {
    charset = charset
      .split('')
      .filter(c => !AMBIGUOUS.includes(c))
      .join('')
  }
  return charset
}

export default function generatePassword(
  length: number,
  includeSpecialChars: boolean,
  includeCapitals: boolean,
  includeNumerics: boolean,
  excludeAmbiguous: boolean = false,
): [string, number, string] {
  const charset = buildCharset({
    uppercase: includeCapitals,
    numbers: includeNumerics,
    symbols: includeSpecialChars,
    avoidAmbiguous: excludeAmbiguous,
  })

  const randomBytes = crypto.getRandomValues(new Uint32Array(length))
  let password = ''
  for (let i = 0; i < length; i++) {
    password += charset[randomBytes[i] % charset.length]
  }

  const result = zxcvbn(password)
  const crackTime = String(result.crack_times_display.offline_slow_hashing_1e4_per_second)

  return [password, result.score, crackTime]
}
