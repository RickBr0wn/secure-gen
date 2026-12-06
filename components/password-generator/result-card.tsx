'use client'

import { Check, Copy, RefreshCw } from 'lucide-react'
import { Button } from '../ui/button'
import { BreachLabelButton } from './breach-button'
import { ColorLegend, ColoredPassword } from './colored-password'
import { useCopy } from './use-copy'

interface ResultCardProps {
  text: string
  onRegenerate: () => void
  onCopied: (text: string) => void
}

export function ResultCard({ text, onRegenerate, onCopied }: ResultCardProps) {
  const { copied, copy } = useCopy(onCopied)

  return (
    <section
      aria-label="Your password"
      className="flex flex-col gap-5 rounded-2xl border bg-card p-5 sm:p-7"
    >
      <span className="text-xs font-semibold uppercase tracking-[0.06em] text-muted-foreground">
        Your password
      </span>
      <ColoredPassword
        text={text}
        className="text-2xl leading-snug tracking-[0.02em] sm:text-[30px]"
      />
      <div className="flex flex-wrap items-center gap-2.5">
        <Button
          type="button"
          className="h-12 w-full gap-2 px-5 text-[15px] font-semibold sm:h-11 sm:w-auto sm:text-sm"
          onClick={() => copy(text)}
        >
          {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
          <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
        </Button>
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
          <Button
            type="button"
            variant="outline"
            className="h-11 gap-2 bg-transparent px-4"
            onClick={onRegenerate}
            aria-keyshortcuts="R"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Regenerate
            <kbd className="ml-1 hidden rounded border px-1.5 font-mono text-[11px] text-muted-foreground sm:inline">
              R
            </kbd>
          </Button>
          <BreachLabelButton key={text} text={text} />
        </div>
        <ColorLegend className="hidden lg:ml-auto lg:flex" />
      </div>
    </section>
  )
}
