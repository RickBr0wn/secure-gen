import { describe, it, expect } from 'vitest'
import generate from '../generate-passphrase'
import { WORDLIST_SIZE } from '../wordlist'
import words from '../../public/words.json'

type Rest = Parameters<typeof generate> extends [unknown, ...infer R] ? R : never
const generatePassphrase = (...args: Rest) => generate(words, ...args)

describe('generatePassphrase', () => {
  it('returns a string', () => {
    expect(typeof generatePassphrase(4, '-', false, false)).toBe('string')
  })

  describe('word count', () => {
    it('generates the requested number of words with hyphen separator', () => {
      for (let count = 3; count <= 6; count++) {
        const passphrase = generatePassphrase(count, '-', false, false)
        expect(passphrase.split('-')).toHaveLength(count)
      }
    })

    it('generates correct word count with dot separator', () => {
      const passphrase = generatePassphrase(4, '.', false, false)
      expect(passphrase.split('.')).toHaveLength(4)
    })

    it('generates correct word count with space separator', () => {
      const passphrase = generatePassphrase(3, ' ', false, false)
      expect(passphrase.split(' ')).toHaveLength(3)
    })
  })

  describe('separator', () => {
    it('joins words with hyphen', () => {
      const passphrase = generatePassphrase(3, '-', false, false)
      expect(passphrase).toContain('-')
    })

    it('joins words with underscore', () => {
      const passphrase = generatePassphrase(3, '_', false, false)
      expect(passphrase).toContain('_')
    })

    it('joins words with no separator (empty string)', () => {
      const passphrase = generatePassphrase(3, '', false, false)
      expect(passphrase).not.toContain('-')
      expect(passphrase).not.toContain('_')
      expect(passphrase).not.toContain('.')
      expect(passphrase).not.toContain(' ')
    })
  })

  describe('capitalization', () => {
    it('capitalizes first letter of each word when enabled', () => {
      for (let i = 0; i < 10; i++) {
        const passphrase = generatePassphrase(4, '-', true, false)
        const words = passphrase.split('-')
        words.forEach(word => {
          expect(word[0]).toBe(word[0].toUpperCase())
        })
      }
    })

    it('does not capitalize words when disabled', () => {
      for (let i = 0; i < 10; i++) {
        const passphrase = generatePassphrase(4, '-', false, false)
        const words = passphrase.split('-')
        words.forEach(word => {
          expect(word).toBe(word.toLowerCase())
        })
      }
    })
  })

  describe('addNumbers', () => {
    it('appends a number when addNumbers is true', () => {
      for (let i = 0; i < 10; i++) {
        const passphrase = generatePassphrase(4, '-', false, true)
        const parts = passphrase.split('-')
        const lastPart = parts[parts.length - 1]
        expect(/^\d+$/.test(lastPart)).toBe(true)
      }
    })

    it('does not append a number when addNumbers is false', () => {
      for (let i = 0; i < 10; i++) {
        const passphrase = generatePassphrase(4, '-', false, false)
        const parts = passphrase.split('-')
        parts.forEach(part => {
          expect(/^\d+$/.test(part)).toBe(false)
        })
      }
    })

    it('appended number is between 0 and 99', () => {
      for (let i = 0; i < 20; i++) {
        const passphrase = generatePassphrase(4, '-', false, true)
        const parts = passphrase.split('-')
        const num = parseInt(parts[parts.length - 1], 10)
        expect(num).toBeGreaterThanOrEqual(0)
        expect(num).toBeLessThanOrEqual(99)
      }
    })
  })

  describe('words source', () => {
    it('only uses words from words.json (no extra characters)', () => {
      for (let i = 0; i < 10; i++) {
        const passphrase = generatePassphrase(4, '-', false, false)
        const words = passphrase.split('-')
        words.forEach(word => {
          expect(/^[a-z]+$/.test(word)).toBe(true)
        })
      }
    })

    it('words come from all letters of the alphabet over many generations', () => {
      const firstLetters = new Set<string>()
      for (let i = 0; i < 200; i++) {
        const passphrase = generatePassphrase(4, '-', false, false)
        passphrase.split('-').forEach(word => firstLetters.add(word[0]))
      }
      // 800 samples from a list covering all 26 letters should hit well over 15 of them
      expect(firstLetters.size).toBeGreaterThan(15)
    })
  })

  describe('wordlist', () => {
    it('matches WORDLIST_SIZE, the EFF large list minus its 4 hyphenated words', () => {
      expect(words).toHaveLength(WORDLIST_SIZE)
      expect(WORDLIST_SIZE).toBe(7772)
    })

    it('has only unique, lowercase a-z words', () => {
      expect(new Set(words).size).toBe(words.length)
      words.forEach(word => expect(word).toMatch(/^[a-z]+$/))
    })
  })

  describe('randomness', () => {
    it('produces different passphrases on successive calls', () => {
      const passphrases = new Set(
        Array.from({ length: 10 }, () => generatePassphrase(4, '-', false, false))
      )
      expect(passphrases.size).toBeGreaterThan(1)
    })
  })
})
