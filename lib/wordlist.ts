/**
 * Number of words in public/words.json: the EFF large wordlist minus its four
 * hyphenated entries. Strength maths needs this before the list itself has
 * loaded; a test keeps it in step with the file.
 */
export const WORDLIST_SIZE = 7772

let pending: Promise<string[]> | null = null

/**
 * Fetches the passphrase wordlist once, on first use, so it is not part of the
 * JavaScript every visitor downloads. A failed fetch is not cached, so the
 * next call retries.
 */
export function loadWordlist(): Promise<string[]> {
  pending ??= fetch('/words.json')
    .then(response => {
      if (!response.ok) throw new Error(`Wordlist request failed: ${response.status}`)
      return response.json() as Promise<string[]>
    })
    .catch(error => {
      pending = null
      throw error
    })
  return pending
}
