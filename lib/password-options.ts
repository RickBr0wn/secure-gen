export type Mode = 'password' | 'passphrase'

export interface PasswordOptions {
  mode: Mode
  // Password mode
  length: number
  uppercase: boolean
  numbers: boolean
  symbols: boolean
  avoidAmbiguous: boolean
  // Passphrase mode
  wordCount: number
  separator: string
  capitalize: boolean
  addNumber: boolean
}

export const LENGTH_MIN = 8
export const LENGTH_MAX = 64
export const WORDS_MIN = 3
export const WORDS_MAX = 10

export const SEPARATORS: { value: string; label: string; name: string }[] = [
  { value: '-', label: '-', name: 'Hyphen' },
  { value: '.', label: '.', name: 'Dot' },
  { value: '_', label: '_', name: 'Underscore' },
  { value: ' ', label: 'space', name: 'Space' },
  { value: '', label: 'none', name: 'No separator' },
]

export interface Preset {
  label: string
  values: Partial<PasswordOptions>
}

export const PRESETS: Record<Mode, Preset[]> = {
  password: [
    { label: 'Simple', values: { length: 12, symbols: false, uppercase: true, numbers: true, avoidAmbiguous: true } },
    { label: 'Strong', values: { length: 20, symbols: true, uppercase: true, numbers: true, avoidAmbiguous: false } },
    { label: 'Max', values: { length: 32, symbols: true, uppercase: true, numbers: true, avoidAmbiguous: false } },
  ],
  passphrase: [
    { label: '5 words', values: { wordCount: 5, separator: '-', capitalize: true, addNumber: false } },
    { label: '6 words', values: { wordCount: 6, separator: '-', capitalize: true, addNumber: false } },
    { label: '5 + number', values: { wordCount: 5, separator: '-', capitalize: true, addNumber: true } },
  ],
}

export const DEFAULT_OPTIONS: PasswordOptions = {
  mode: 'password',
  length: 20,
  uppercase: true,
  numbers: true,
  symbols: true,
  avoidAmbiguous: false,
  // 5 words is the shortest EFF passphrase that rates Strong (~65 bits).
  wordCount: 5,
  separator: '-',
  capitalize: true,
  addNumber: false,
}

/** True when every value the preset sets matches the current options. */
export function matchesPreset(options: PasswordOptions, preset: Preset): boolean {
  return (Object.keys(preset.values) as (keyof PasswordOptions)[]).every(
    key => options[key] === preset.values[key],
  )
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}
