'use client'

import * as React from 'react'
import { setNonce } from 'get-nonce'
import { ThemeProvider as NextThemesProvider, type ThemeProviderProps } from 'next-themes'

export function ThemeProvider({ children, nonce, ...props }: ThemeProviderProps) {
  // Radix menus lock scrolling with an injected <style> tag. The library that
  // adds it reads its CSP nonce from get-nonce, so hand this request's nonce
  // over before any menu can open.
  if (nonce) setNonce(nonce)
  return (
    <NextThemesProvider nonce={nonce} {...props}>
      {children}
    </NextThemesProvider>
  )
}
