import { randomInt, randomItem } from './random'

const words: string[] = require('../public/words.json') as string[]

export const WORDLIST_SIZE = words.length

export default function generatePassphrase(
  wordCount: number,
  separator: string = '-',
  capitalize: boolean = false,
  addNumbers: boolean = false
): string {
  const selectedWords: string[] = []
  for (let i = 0; i < wordCount; i++) {
    const word = randomItem(words)
    selectedWords.push(capitalize ? word.charAt(0).toUpperCase() + word.slice(1) : word)
  }

  let passphrase = selectedWords.join(separator)
  if (addNumbers) {
    const num = randomInt(100)
    passphrase += separator + num
  }

  return passphrase
}
