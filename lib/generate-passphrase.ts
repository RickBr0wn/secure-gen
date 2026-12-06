import { randomInt, randomItem } from './random'

/** Builds a passphrase from `words`, which comes from loadWordlist(). */
export default function generatePassphrase(
  words: readonly string[],
  wordCount: number,
  separator: string = '-',
  capitalize: boolean = false,
  addNumbers: boolean = false,
): string {
  const selectedWords: string[] = []
  for (let i = 0; i < wordCount; i++) {
    const word = randomItem(words)
    selectedWords.push(capitalize ? word.charAt(0).toUpperCase() + word.slice(1) : word)
  }

  let passphrase = selectedWords.join(separator)
  if (addNumbers) {
    passphrase += separator + randomInt(100)
  }

  return passphrase
}
