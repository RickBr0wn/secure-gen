'use client'

import { Check, Copy, Pin } from 'lucide-react'
import { Button } from '../ui/button'
import { cn } from '~/lib/utils'
import { BreachIconButton } from './breach-button'
import { ColoredPassword } from './colored-password'
import { useCopy } from './use-copy'

export interface Alternative {
  id: string
  text: string
  pinned: boolean
}

interface AlternativesListProps {
  entries: Alternative[]
  onTogglePin: (id: string) => void
  onCopied: (text: string) => void
}

function AlternativeRow({
  entry,
  onTogglePin,
  onCopied,
}: {
  entry: Alternative
  onTogglePin: (id: string) => void
  onCopied: (text: string) => void
}) {
  const { copied, copy } = useCopy(onCopied)

  return (
    <li
      className={cn(
        'flex items-center rounded-xl border bg-card py-0.5 pl-4 pr-1 transition-colors',
        entry.pinned && 'border-primary',
      )}
    >
      <ColoredPassword text={entry.text} className="min-w-0 flex-1 py-2 text-sm sm:text-[15px]" />
      <BreachIconButton text={entry.text} />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={cn('h-11 w-11 shrink-0', entry.pinned ? 'text-primary' : 'text-muted-foreground')}
        onClick={() => onTogglePin(entry.id)}
        aria-pressed={entry.pinned}
        aria-label={entry.pinned ? 'Unpin' : 'Pin to keep when regenerating'}
      >
        <Pin className={cn('h-4 w-4', entry.pinned && 'fill-current')} aria-hidden="true" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-11 w-11 shrink-0 text-muted-foreground"
        onClick={() => copy(entry.text)}
        aria-label={copied ? 'Copied' : 'Copy'}
      >
        {copied ? (
          <Check className="h-4 w-4 text-primary" aria-hidden="true" />
        ) : (
          <Copy className="h-4 w-4" aria-hidden="true" />
        )}
      </Button>
    </li>
  )
}

export function AlternativesList({ entries, onTogglePin, onCopied }: AlternativesListProps) {
  return (
    <section aria-labelledby="alternatives-heading" className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-3">
        <h2
          id="alternatives-heading"
          className="text-xs font-semibold uppercase tracking-[0.06em] text-muted-foreground"
        >
          Alternatives
        </h2>
        <span className="hidden text-xs text-muted-foreground sm:inline">
          Pin one to keep it when you regenerate
        </span>
      </div>
      <ul className="flex flex-col gap-2" aria-live="polite">
        {entries.map(entry => (
          // Keyed by id, so a new password gets a fresh breach check.
          <AlternativeRow key={entry.id} entry={entry} onTogglePin={onTogglePin} onCopied={onCopied} />
        ))}
      </ul>
    </section>
  )
}
