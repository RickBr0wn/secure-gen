'use client'

import { useState } from 'react'
import { Slider } from '../ui/slider'
import { cn } from '~/lib/utils'
import {
  LENGTH_MAX,
  LENGTH_MIN,
  PRESETS,
  SEPARATORS,
  WORDS_MAX,
  WORDS_MIN,
  matchesPreset,
  type Mode,
  type PasswordOptions,
} from '~/lib/password-options'
import type { Strength } from '~/lib/settings-strength'
import { StrengthMeter } from './strength-meter'

interface SettingsPanelProps {
  options: PasswordOptions
  onChange: (patch: Partial<PasswordOptions>) => void
  strength: Strength
}

const MODES: { value: Mode; label: string }[] = [
  { value: 'password', label: 'Password' },
  { value: 'passphrase', label: 'Passphrase' },
]

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-xs font-semibold uppercase tracking-[0.06em] text-muted-foreground">
      {children}
    </span>
  )
}

function Pill({
  pressed,
  onClick,
  label,
  className,
  children,
}: {
  pressed: boolean
  onClick: () => void
  label?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      aria-label={label}
      onClick={onClick}
      className={cn(
        'h-10 rounded-lg border px-1 font-mono text-xs transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        pressed
          ? 'border-primary bg-primary/10 text-primary'
          : 'text-muted-foreground hover:bg-accent hover:text-foreground',
        className,
      )}
    >
      {children}
    </button>
  )
}

/** A slider with a number box beside it. Typing only commits values inside the range. */
function RangeField({
  id,
  label,
  value,
  min,
  max,
  onChange,
}: {
  id: string
  label: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
}) {
  const [draft, setDraft] = useState<string | null>(null)

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          value={draft ?? String(value)}
          onChange={e => {
            setDraft(e.target.value)
            const next = Number.parseInt(e.target.value, 10)
            if (!Number.isNaN(next) && next >= min && next <= max) onChange(next)
          }}
          onBlur={() => setDraft(null)}
          className="h-9 w-16 rounded-lg border bg-background text-center font-mono text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>
      <Slider
        min={min}
        max={max}
        step={1}
        value={[value]}
        onValueChange={([next]) => {
          setDraft(null)
          onChange(next)
        }}
        thumbLabel={label}
      />
    </div>
  )
}

export function SettingsPanel({ options, onChange, strength }: SettingsPanelProps) {
  const { mode } = options

  return (
    <section
      aria-label="Settings"
      className="flex flex-col gap-6 rounded-2xl border bg-card p-5 sm:p-6"
    >
      <div role="group" aria-label="Mode" className="grid grid-cols-2 rounded-xl border bg-background p-1">
        {MODES.map(m => (
          <button
            key={m.value}
            type="button"
            aria-pressed={mode === m.value}
            onClick={() => onChange({ mode: m.value })}
            className={cn(
              'h-10 rounded-lg text-sm transition-colors',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              mode === m.value
                ? 'bg-secondary font-semibold text-foreground'
                : 'font-medium text-muted-foreground hover:text-foreground',
            )}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2.5">
        <SectionLabel>Presets</SectionLabel>
        <div className="flex gap-2">
          {PRESETS[mode].map(preset => (
            <Pill
              key={preset.label}
              pressed={matchesPreset(options, preset)}
              onClick={() => onChange(preset.values)}
              className="flex-1 whitespace-nowrap rounded-full px-2 font-sans text-[13px]"
            >
              {preset.label}
            </Pill>
          ))}
        </div>
      </div>

      {mode === 'password' ? (
        <>
          <RangeField
            id="length"
            label="Length"
            value={options.length}
            min={LENGTH_MIN}
            max={LENGTH_MAX}
            onChange={length => onChange({ length })}
          />
          <div className="flex flex-col gap-2.5">
            <span className="text-sm font-medium">Characters</span>
            <div className="grid grid-cols-4 gap-1.5">
              <Pill pressed={options.uppercase} onClick={() => onChange({ uppercase: !options.uppercase })} label="A-Z uppercase letters">
                A-Z
              </Pill>
              <Pill pressed={options.numbers} onClick={() => onChange({ numbers: !options.numbers })} label="0-9 numbers">
                0-9
              </Pill>
              <Pill pressed={options.symbols} onClick={() => onChange({ symbols: !options.symbols })} label="Symbols">
                !@#
              </Pill>
              <Pill
                pressed={options.avoidAmbiguous}
                onClick={() => onChange({ avoidAmbiguous: !options.avoidAmbiguous })}
                label="no 0O1lI look-alike characters"
              >
                no 0O1lI
              </Pill>
            </div>
            <span className="text-xs text-muted-foreground">
              Tap to include or leave out. &ldquo;no 0O1lI&rdquo; skips characters that look alike.
            </span>
          </div>
        </>
      ) : (
        <>
          <RangeField
            id="words"
            label="Words"
            value={options.wordCount}
            min={WORDS_MIN}
            max={WORDS_MAX}
            onChange={wordCount => onChange({ wordCount })}
          />
          <div className="flex flex-col gap-2.5">
            <span className="text-sm font-medium" id="separator-label">
              Separator
            </span>
            <div role="group" aria-labelledby="separator-label" className="grid grid-cols-5 gap-1.5">
              {SEPARATORS.map(sep => (
                <Pill
                  key={sep.name}
                  pressed={options.separator === sep.value}
                  onClick={() => onChange({ separator: sep.value })}
                  label={sep.name}
                >
                  {sep.label}
                </Pill>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <Pill
              pressed={options.capitalize}
              onClick={() => onChange({ capitalize: !options.capitalize })}
              className="font-sans text-[13px]"
            >
              Capitalise
            </Pill>
            <Pill
              pressed={options.addNumber}
              onClick={() => onChange({ addNumber: !options.addNumber })}
              className="font-sans text-[13px]"
            >
              Add number
            </Pill>
          </div>
        </>
      )}

      <div className="border-t pt-5">
        <StrengthMeter strength={strength} />
      </div>
    </section>
  )
}
