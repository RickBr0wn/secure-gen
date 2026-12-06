'use client'

import { useEffect, useState } from 'react'

const SETTING_KEY = 'securegen-clear-clipboard'
export const CLEAR_AFTER_SECONDS = 30

let clearTimer: ReturnType<typeof setTimeout> | undefined
// Set when the user changes the setting, so it holds even if localStorage is unavailable.
let chosen: boolean | null = null

export function isAutoClearEnabled(): boolean {
  if (chosen !== null) return chosen
  try {
    return localStorage.getItem(SETTING_KEY) === 'true'
  } catch {
    return false
  }
}

/**
 * Copies text, and if auto-clear is on, empties the clipboard
 * CLEAR_AFTER_SECONDS later. Each copy restarts the countdown.
 *
 * Browsers only allow clipboard writes from a focused page, so the clear is
 * skipped if SecureGen is not the active tab when the time is up. It does not
 * read the clipboard first (that needs a permission prompt), so anything
 * copied elsewhere in the meantime is cleared too.
 */
export async function copyToClipboard(text: string): Promise<void> {
  await navigator.clipboard.writeText(text)
  clearTimeout(clearTimer)
  if (!isAutoClearEnabled()) return
  clearTimer = setTimeout(() => {
    if (!document.hasFocus()) return
    navigator.clipboard.writeText('').catch(() => {
      // Nothing useful to tell the user at this point.
    })
  }, CLEAR_AFTER_SECONDS * 1000)
}

/** The stored auto-clear preference, read after mount so the server render matches. */
export function useAutoClearSetting() {
  const [enabled, setEnabled] = useState(false)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEnabled(isAutoClearEnabled())
    setHydrated(true)
  }, [])

  const toggle = () => {
    const next = !enabled
    setEnabled(next)
    chosen = next
    if (!next) clearTimeout(clearTimer)
    try {
      localStorage.setItem(SETTING_KEY, String(next))
    } catch {
      // localStorage unavailable: the setting lasts for this visit only.
    }
  }

  return { enabled, hydrated, toggle }
}
