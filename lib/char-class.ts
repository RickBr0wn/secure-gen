export type CharClass = 'letter' | 'digit' | 'symbol'

export interface Segment {
  text: string
  kind: CharClass
}

export function charClass(char: string): CharClass {
  if (/[0-9]/.test(char)) return 'digit'
  if (/[A-Za-z]/.test(char)) return 'letter'
  return 'symbol'
}

/** Splits text into runs of the same character class, so each run can be coloured. */
export function segmentByClass(text: string): Segment[] {
  const segments: Segment[] = []
  for (const char of text) {
    const kind = charClass(char)
    const last = segments[segments.length - 1]
    if (last && last.kind === kind) {
      last.text += char
    } else {
      segments.push({ text: char, kind })
    }
  }
  return segments
}
