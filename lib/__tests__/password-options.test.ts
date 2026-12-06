import { describe, it, expect } from 'vitest'
import { DEFAULT_OPTIONS, PRESETS, clamp, matchesPreset } from '../password-options'
import { settingsStrength } from '../settings-strength'

describe('matchesPreset', () => {
  it('matches the Strong preset with the default options', () => {
    const strong = PRESETS.password.find(p => p.label === 'Strong')!
    expect(matchesPreset(DEFAULT_OPTIONS, strong)).toBe(true)
  })

  it('stops matching once any preset value changes', () => {
    const strong = PRESETS.password.find(p => p.label === 'Strong')!
    expect(matchesPreset({ ...DEFAULT_OPTIONS, length: 21 }, strong)).toBe(false)
  })

  it('ignores options the preset does not set', () => {
    const strong = PRESETS.password.find(p => p.label === 'Strong')!
    expect(matchesPreset({ ...DEFAULT_OPTIONS, wordCount: 9 }, strong)).toBe(true)
  })
})

describe('passphrase presets', () => {
  it('starts on the 5 words preset', () => {
    const fiveWords = PRESETS.passphrase.find(p => p.label === '5 words')!
    expect(matchesPreset({ ...DEFAULT_OPTIONS, mode: 'passphrase' }, fiveWords)).toBe(true)
  })

  it('only offers presets rated Strong or better', () => {
    PRESETS.passphrase.forEach(preset => {
      const options = { ...DEFAULT_OPTIONS, mode: 'passphrase' as const, ...preset.values }
      expect(settingsStrength(options).score).toBeGreaterThanOrEqual(3)
    })
  })
})

describe('clamp', () => {
  it('keeps values inside the range', () => {
    expect(clamp(5, 8, 64)).toBe(8)
    expect(clamp(70, 8, 64)).toBe(64)
    expect(clamp(20, 8, 64)).toBe(20)
  })
})
