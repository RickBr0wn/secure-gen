import { describe, it, expect } from 'vitest'
import { charClass, segmentByClass } from '../char-class'

describe('charClass', () => {
  it('classifies letters, digits and symbols', () => {
    expect(charClass('a')).toBe('letter')
    expect(charClass('Z')).toBe('letter')
    expect(charClass('7')).toBe('digit')
    expect(charClass('!')).toBe('symbol')
    expect(charClass(' ')).toBe('symbol')
  })
})

describe('segmentByClass', () => {
  it('returns an empty list for an empty string', () => {
    expect(segmentByClass('')).toEqual([])
  })

  it('groups consecutive characters of the same class', () => {
    expect(segmentByClass('ab12!?c')).toEqual([
      { text: 'ab', kind: 'letter' },
      { text: '12', kind: 'digit' },
      { text: '!?', kind: 'symbol' },
      { text: 'c', kind: 'letter' },
    ])
  })

  it('keeps every character, in order', () => {
    const text = '})7c0|DqR)TF|>9wXp2!'
    expect(segmentByClass(text).map(s => s.text).join('')).toBe(text)
  })
})
