import { segmentByClass, type CharClass } from '~/lib/char-class'
import { cn } from '~/lib/utils'

const COLOR: Record<CharClass, string> = {
  letter: '',
  digit: 'text-digit',
  symbol: 'text-symbol',
}

/**
 * Shows a password in monospace with digits and symbols coloured.
 * `overflow-wrap: anywhere` prefers natural breaks (after a passphrase's
 * hyphen or space) and only splits mid-word when nothing else fits.
 */
export function ColoredPassword({ text, className }: { text: string; className?: string }) {
  return (
    <span className={cn('font-mono [overflow-wrap:anywhere]', className)}>
      {segmentByClass(text).map((segment, i) => (
        <span key={i} className={COLOR[segment.kind]}>
          {segment.text}
        </span>
      ))}
    </span>
  )
}

export function ColorLegend({ className }: { className?: string }) {
  return (
    <span className={cn('flex gap-3 text-xs text-muted-foreground', className)}>
      <span>
        <span className="font-mono text-foreground">Aa</span> letters
      </span>
      <span>
        <span className="font-mono text-digit">09</span> digits
      </span>
      <span>
        <span className="font-mono text-symbol">#!</span> symbols
      </span>
    </span>
  )
}
