'use client'

import { useState } from 'react'
import { Check, ChevronDown, Copy, Eye, EyeOff, Trash2 } from 'lucide-react'
import { Button } from '../ui/button'
import { cn } from '~/lib/utils'
import type { HistoryEntry } from '~/lib/use-password-history'
import { useCopy } from './use-copy'

function formatTimestamp(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

function HistoryRow({ entry }: { entry: HistoryEntry }) {
  const [revealed, setRevealed] = useState(false)
  const { copied, copy } = useCopy()

  const masked = entry.text.slice(0, 4) + '•'.repeat(Math.max(0, entry.text.length - 4))

  return (
    <li className="flex items-center gap-1 border-b py-1 last:border-0">
      <span className="min-w-0 flex-1 break-all font-mono text-xs">
        {revealed ? entry.text : masked}
      </span>
      <span className="shrink-0 px-1 text-xs tabular-nums text-muted-foreground">
        {formatTimestamp(entry.timestamp)}
      </span>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-11 w-11 shrink-0 text-muted-foreground"
        onClick={() => setRevealed(r => !r)}
        aria-label={revealed ? 'Hide password' : 'Reveal password'}
      >
        {revealed ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-11 w-11 shrink-0 text-muted-foreground"
        onClick={() => copy(entry.text)}
        aria-label={copied ? 'Copied' : 'Copy'}
      >
        {copied ? <Check className="h-4 w-4 text-primary" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
      </Button>
    </li>
  )
}

interface HistorySectionProps {
  enabled: boolean
  entries: HistoryEntry[]
  onToggle: () => void
  onClear: () => void
}

/** Off: a dashed prompt to turn history on. On: a collapsible list of copied passwords. */
export function HistorySection({ enabled, entries, onToggle, onClear }: HistorySectionProps) {
  const [open, setOpen] = useState(false)

  if (!enabled) {
    return (
      <button
        type="button"
        onClick={onToggle}
        className="flex min-h-[52px] items-center justify-between gap-3 rounded-xl border border-dashed px-4 py-2.5 text-left text-[13px] text-muted-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm"
      >
        <span>History is off. Turn it on to keep your last 10 copied passwords in this browser, unencrypted.</span>
        <span className="whitespace-nowrap font-medium text-foreground">Turn on</span>
      </button>
    )
  }

  return (
    <section aria-label="History" className="overflow-hidden rounded-xl border bg-card">
      <div className="flex items-center justify-between gap-2 pr-2">
        <button
          type="button"
          className="flex min-h-[52px] flex-1 items-center gap-2 px-4 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
          onClick={() => setOpen(o => !o)}
          aria-expanded={open}
        >
          <ChevronDown className={cn('h-4 w-4 transition-transform', open && 'rotate-180')} aria-hidden="true" />
          History ({entries.length})
        </button>
        <Button type="button" variant="ghost" size="sm" className="h-11 text-muted-foreground" onClick={onToggle}>
          Turn off
        </Button>
      </div>

      {open && (
        <div className="border-t px-4 pb-3">
          <p className="pt-3 text-xs text-muted-foreground">
            Saved unencrypted in this browser&apos;s storage. Anyone with access to this device can read them.
          </p>
          {entries.length === 0 ? (
            <p className="py-4 text-center text-xs text-muted-foreground">
              No history yet. Copy a password to start.
            </p>
          ) : (
            <>
              <ul>
                {entries.map(entry => (
                  <HistoryRow key={entry.id} entry={entry} />
                ))}
              </ul>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="mt-2 h-11 w-full gap-2 text-destructive hover:text-destructive"
                onClick={onClear}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Clear history
              </Button>
            </>
          )}
        </div>
      )}
    </section>
  )
}
