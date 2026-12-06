'use client'

import { useState } from 'react'
import { checkPwned } from '~/lib/check-pwned'

export type BreachState =
  | { status: 'idle' }
  | { status: 'checking' }
  | { status: 'done'; count: number }
  | { status: 'error' }

/**
 * Checks one password against HaveIBeenPwned. The state belongs to the
 * component using it, so give that component a `key` per password and the
 * result resets whenever the password changes.
 */
export function useBreachCheck(text: string) {
  const [state, setState] = useState<BreachState>({ status: 'idle' })

  const check = async () => {
    if (state.status === 'checking') return
    setState({ status: 'checking' })
    try {
      const count = await checkPwned(text)
      setState({ status: 'done', count })
    } catch {
      setState({ status: 'error' })
    }
  }

  return { state, check }
}

export function breachLabel(state: BreachState): string {
  switch (state.status) {
    case 'idle':
      return 'Check for breaches'
    case 'checking':
      return 'Checking breaches'
    case 'error':
      return 'Breach check failed, try again'
    case 'done':
      return state.count > 0
        ? `Found in ${state.count.toLocaleString()} breaches`
        : 'Not found in known breaches'
  }
}
