'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import generatePassword from '~/lib/generate-password'
import generatePassphrase from '~/lib/generate-passphrase'
import { DEFAULT_OPTIONS, type PasswordOptions } from '~/lib/password-options'
import { settingsStrength } from '~/lib/settings-strength'
import { usePasswordHistory } from '~/lib/use-password-history'
import { loadWordlist } from '~/lib/wordlist'
import { useToast } from '../ui/use-toast'
import { AlternativesList, type Alternative } from './alternatives-list'
import { ClipboardSetting } from './clipboard-setting'
import { HistorySection } from './history-panel'
import { ResultCard } from './result-card'
import { SettingsPanel } from './settings-panel'

/** One main password plus four alternatives. */
const BATCH_SIZE = 5

type Entry = Alternative

/** The passphrase wordlist, or null until it has loaded. */
type Words = readonly string[] | null

let nextId = 0
function newEntry(options: PasswordOptions, words: Words): Entry {
  let text: string
  if (options.mode === 'password') {
    text = generatePassword(options.length, options.symbols, options.uppercase, options.numbers, options.avoidAmbiguous)
  } else {
    if (!words) throw new Error('Passphrase requested before the wordlist loaded')
    text = generatePassphrase(words, options.wordCount, options.separator, options.capitalize, options.addNumber)
  }
  return { id: String(nextId++), text, pinned: false }
}

function freshBatch(options: PasswordOptions, words: Words): Entry[] {
  return Array.from({ length: BATCH_SIZE }, () => newEntry(options, words))
}

/** The main password is always replaced. Alternatives are replaced unless pinned. */
function regenerateBatch(options: PasswordOptions, words: Words, current: Entry[]): Entry[] {
  return current.map((entry, i) => (i > 0 && entry.pinned ? entry : newEntry(options, words)))
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}

export default function PasswordGenerator() {
  const [options, setOptions] = useState<PasswordOptions>(DEFAULT_OPTIONS)
  // Passwords are created in the browser only, after mount, so the server
  // never renders one and there is no hydration mismatch.
  const [entries, setEntries] = useState<Entry[] | null>(null)
  const [words, setWords] = useState<Words>(null)
  // The latest options, for when the wordlist finishes loading.
  const optionsRef = useRef(DEFAULT_OPTIONS)
  const history = usePasswordHistory()
  const { toast } = useToast()
  const strength = useMemo(() => settingsStrength(options), [options])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEntries(freshBatch(DEFAULT_OPTIONS, null))
  }, [])

  const applyOptions = (next: PasswordOptions) => {
    optionsRef.current = next
    setOptions(next)
  }

  /** Loads the wordlist on first use of passphrase mode, then fills in passphrases. */
  const loadWords = () => {
    loadWordlist()
      .then(list => {
        setWords(list)
        const current = optionsRef.current
        if (current.mode === 'passphrase') setEntries(freshBatch(current, list))
      })
      .catch(() => {
        toast({
          title: 'Could not load the passphrase wordlist',
          description: 'Check your connection and try again.',
          variant: 'destructive',
        })
        const fallback: PasswordOptions = { ...optionsRef.current, mode: 'password' }
        applyOptions(fallback)
        setEntries(freshBatch(fallback, null))
      })
  }

  const updateOptions = (patch: Partial<PasswordOptions>) => {
    const next = { ...options, ...patch }
    const modeChanged = next.mode !== options.mode
    applyOptions(next)

    if (next.mode === 'passphrase' && !words) {
      // Show a placeholder until the wordlist arrives. Changes made meanwhile
      // are picked up from optionsRef when it does.
      if (modeChanged) {
        setEntries(null)
        loadWords()
      }
      return
    }
    // A new mode starts a fresh batch, so no pins carry over between modes.
    setEntries(prev => (modeChanged || !prev ? freshBatch(next, words) : regenerateBatch(next, words, prev)))
  }

  const regenerate = useCallback(() => {
    if (options.mode === 'passphrase' && !words) return
    setEntries(prev => (prev ? regenerateBatch(options, words, prev) : prev))
  }, [options, words])

  const togglePin = (id: string) => {
    setEntries(prev => prev && prev.map(e => (e.id === id ? { ...e, pinned: !e.pinned } : e)))
  }

  // Press R to regenerate, unless typing in a field or using a shortcut.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'r' || e.ctrlKey || e.metaKey || e.altKey) return
      if (isTypingTarget(e.target)) return
      e.preventDefault()
      regenerate()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [regenerate])

  const [main, ...alternatives] = entries ?? []

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-x-7">
      {/* Source order is the mobile order: password, settings, alternatives, history. */}
      <div className="lg:col-start-2 lg:row-start-1">
        {main ? (
          <ResultCard text={main.text} onRegenerate={regenerate} onCopied={history.add} />
        ) : (
          <div className="h-[220px] animate-pulse rounded-2xl border bg-card" aria-hidden="true" />
        )}
      </div>

      <div className="lg:col-start-1 lg:row-span-3 lg:row-start-1">
        <SettingsPanel options={options} onChange={updateOptions} strength={strength} />
      </div>

      <div className="lg:col-start-2">
        {entries && (
          <AlternativesList entries={alternatives} onTogglePin={togglePin} onCopied={history.add} />
        )}
      </div>

      <div className="space-y-3 lg:col-start-2">
        {history.hydrated && (
          <HistorySection
            enabled={history.enabled}
            entries={history.history}
            onToggle={history.toggle}
            onClear={history.clear}
          />
        )}
        <ClipboardSetting />
      </div>
    </div>
  )
}
