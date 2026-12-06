import type { Strength } from '~/lib/settings-strength'
import { cn } from '~/lib/utils'

const FILL = ['bg-destructive', 'bg-destructive', 'bg-symbol', 'bg-primary', 'bg-primary']

export function StrengthMeter({ strength }: { strength: Strength }) {
  const filled = strength.score + 1
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-semibold">{strength.label}</span>
        <span className="text-right text-[13px] text-muted-foreground">
          ~{Math.round(strength.bits)} bits · {strength.crackTime}
        </span>
      </div>
      <div
        className="grid grid-cols-5 gap-1"
        role="meter"
        aria-label="Strength of these settings"
        aria-valuemin={1}
        aria-valuemax={5}
        aria-valuenow={filled}
        aria-valuetext={strength.label}
      >
        {Array.from({ length: 5 }, (_, i) => (
          <span
            key={i}
            className={cn(
              'h-1.5 rounded-full transition-colors duration-300',
              i < filled ? FILL[strength.score] : 'bg-secondary',
            )}
          />
        ))}
      </div>
      <span className="text-xs text-muted-foreground">
        Strength of these settings. Crack time is the average for an offline attack at 10 billion
        guesses a second.
      </span>
    </div>
  )
}
