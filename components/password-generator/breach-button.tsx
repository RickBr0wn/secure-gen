'use client'

import { Loader2, Shield, ShieldAlert, ShieldCheck } from 'lucide-react'
import { Button } from '../ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip'
import { cn } from '~/lib/utils'
import { breachLabel, useBreachCheck, type BreachState } from './use-breach-check'

/**
 * The icon's shape, not only its colour, shows the result:
 * plain shield (not checked), tick (not found), alert (found or failed).
 */
function BreachIcon({ state, className }: { state: BreachState; className?: string }) {
  const base = cn('h-4 w-4', className)
  switch (state.status) {
    case 'checking':
      return <Loader2 className={cn(base, 'animate-spin')} aria-hidden="true" />
    case 'error':
      return <ShieldAlert className={cn(base, 'text-symbol')} aria-hidden="true" />
    case 'done':
      return state.count > 0 ? (
        <ShieldAlert className={cn(base, 'text-destructive')} aria-hidden="true" />
      ) : (
        <ShieldCheck className={cn(base, 'text-primary')} aria-hidden="true" />
      )
    default:
      return <Shield className={base} aria-hidden="true" />
  }
}

function resultTextClass(state: BreachState) {
  if (state.status !== 'done') return ''
  return state.count > 0
    ? 'text-destructive hover:text-destructive'
    : 'text-primary hover:text-primary'
}

/** Icon-only version for the alternative rows, with a tooltip. */
export function BreachIconButton({ text }: { text: string }) {
  const { state, check } = useBreachCheck(text)
  const label = breachLabel(state)

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-11 w-11 shrink-0 text-muted-foreground"
          onClick={check}
          aria-label={label}
          aria-busy={state.status === 'checking'}
        >
          <BreachIcon state={state} />
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

/**
 * Shorter visible text for the labelled button. It is also the button's
 * accessible name, so voice-control users can say what they see (WCAG 2.5.3);
 * the full wording is in the title.
 */
function shortBreachLabel(state: BreachState): string {
  if (state.status === 'idle') return 'Check breaches'
  if (state.status === 'checking') return 'Checking…'
  if (state.status === 'error') return 'Check failed, retry'
  return state.count > 0 ? `In ${state.count.toLocaleString()} breaches` : 'Not breached'
}

/** Labelled version for the main password card. */
export function BreachLabelButton({ text }: { text: string }) {
  const { state, check } = useBreachCheck(text)
  const label = breachLabel(state)

  return (
    <Button
      type="button"
      variant="outline"
      className={cn(
        'h-auto min-h-11 gap-1.5 whitespace-normal bg-transparent px-2.5 py-2 leading-tight sm:gap-2 sm:px-4',
        resultTextClass(state),
      )}
      onClick={check}
      aria-busy={state.status === 'checking'}
      title={label}
    >
      <BreachIcon state={state} className="shrink-0" />
      <span aria-live="polite">{shortBreachLabel(state)}</span>
    </Button>
  )
}
