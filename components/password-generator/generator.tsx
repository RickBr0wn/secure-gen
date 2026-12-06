'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import generatePassword from '~/lib/generate-password'
import generatePassphrase from '~/lib/generate-passphrase'
import { DEFAULT_OPTIONS, type PasswordOptions } from '~/lib/password-options'
import { settingsStrength } from '~/lib/settings-strength'
import { usePasswordHistory } from '~/lib/use-password-history'
import { AlternativesList, type Alternative } from './alternatives-list'
import { HistorySection } from './history-panel'
import { ResultCard } from './result-card'
import { SettingsPanel } from './settings-panel'

/** One main password plus four alternatives. */
const BATCH_SIZE = 5

type Entry = Alternative

let nextId = 0
function newEntry(options: PasswordOptions): Entry {
  const [text] =
    options.mode === 'password'
      ? generatePassword(options.length, options.symbols, options.uppercase, options.numbers, options.avoidAmbiguous)
      : generatePassphrase(options.wordCount, options.separator, options.capitalize, options.addNumber)
  return { id: String(nextId++), text, pinned: false }
}

/** The main password is always replaced. Alternatives are replaced unless pinned. */
function regenerateBatch(options: PasswordOptions, current: Entry[]): Entry[] {
  return current.map((entry, i) => (i > 0 && entry.pinned ? entry : newEntry(options)))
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
  const history = usePasswordHistory()
  const strength = useMemo(() => settingsStrength(options), [options])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEntries(Array.from({ length: BATCH_SIZE }, () => newEntry(DEFAULT_OPTIONS)))
  }, [])

  const updateOptions = (patch: Partial<PasswordOptions>) => {
    const next = { ...options, ...patch }
    setOptions(next)
    setEntries(prev => (prev ? regenerateBatch(next, prev) : prev))
  }

  const regenerate = useCallback(() => {
    setEntries(prev => (prev ? regenerateBatch(options, prev) : prev))
  }, [options])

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

      <div className="lg:col-start-2">
        {history.hydrated && (
          <HistorySection
            enabled={history.enabled}
            entries={history.history}
            onToggle={history.toggle}
            onClear={history.clear}
          />
        )}
      </div>
    </div>
  )
}
