'use client'

import { useEffect, useRef, useState } from 'react'
import { copyToClipboard } from '~/lib/clipboard'
import { useToast } from '../ui/use-toast'

const COPIED_DURATION_MS = 2000

/** Copies text to the clipboard and reports `copied` for a short moment afterwards. */
export function useCopy(onCopied?: (text: string) => void) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const { toast } = useToast()

  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async (text: string) => {
    try {
      await copyToClipboard(text)
      setCopied(true)
      onCopied?.(text)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), COPIED_DURATION_MS)
    } catch {
      toast({
        title: 'Copy failed',
        description: 'Could not access the clipboard. Please copy manually.',
        variant: 'destructive',
      })
    }
  }

  return { copied, copy }
}
