'use client'

import { CLEAR_AFTER_SECONDS, useAutoClearSetting } from '~/lib/clipboard'
import { cn } from '~/lib/utils'

/** Opt-in switch: empty the clipboard a short while after copying. */
export function ClipboardSetting() {
  const { enabled, hydrated, toggle } = useAutoClearSetting()
  if (!hydrated) return null

  return (
    <div className="flex min-h-[52px] items-center justify-between gap-3 rounded-xl border px-4 py-2.5">
      <div className="text-[13px] sm:text-sm">
        <p id="clipboard-setting-label" className="font-medium">
          Clear clipboard after {CLEAR_AFTER_SECONDS} seconds
        </p>
        <p className="text-xs text-muted-foreground">Works while SecureGen is the open tab.</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        aria-labelledby="clipboard-setting-label"
        onClick={toggle}
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
          enabled ? 'bg-primary' : 'bg-input',
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            'block h-5 w-5 rounded-full bg-background shadow transition-transform',
            enabled ? 'translate-x-5' : 'translate-x-0',
          )}
        />
      </button>
    </div>
  )
}
