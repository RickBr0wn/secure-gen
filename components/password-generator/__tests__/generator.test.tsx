import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import words from '../../../public/words.json'

// Radix's slider measures itself; jsdom has no ResizeObserver.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}

let wordlistOk = true
const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
  const url = String(input)
  if (url === '/words.json') {
    return wordlistOk
      ? new Response(JSON.stringify(words), { status: 200 })
      : new Response('', { status: 503 })
  }
  if (url.startsWith('https://api.pwnedpasswords.com/range/')) {
    return new Response('0000000000000000000000000000000000A:1\n', { status: 200 })
  }
  throw new Error(`Unexpected fetch: ${url}`)
})

beforeEach(() => {
  wordlistOk = true
  fetchMock.mockClear()
  vi.stubGlobal('fetch', fetchMock)
  localStorage.clear()
  // A fresh module graph per test, so the cached wordlist doesn't leak between tests.
  vi.resetModules()
})

afterEach(() => {
  vi.unstubAllGlobals()
})

async function renderGenerator() {
  const { default: PasswordGenerator } = await import('../generator')
  const { TooltipProvider } = await import('../../ui/tooltip')
  const { Toaster } = await import('../../ui/toaster')
  const user = userEvent.setup()
  render(
    <TooltipProvider>
      <PasswordGenerator />
      <Toaster />
    </TooltipProvider>,
  )
  await screen.findByRole('region', { name: 'Your password' })
  return user
}

const mainCard = () => screen.getByRole('region', { name: 'Your password' })
const mainText = () => mainCard().querySelector('.font-mono')!.textContent!
const alternativeRows = () =>
  within(screen.getByRole('region', { name: 'Alternatives' })).getAllByRole('listitem')
const alternativeTexts = () => alternativeRows().map(row => row.querySelector('.font-mono')!.textContent!)
const allTexts = () => [mainText(), ...alternativeTexts()]
const regenerateButton = () => within(mainCard()).getByRole('button', { name: /Regenerate/ })

describe('PasswordGenerator', () => {
  it('starts with one main password and four alternatives, 20 characters each', async () => {
    await renderGenerator()
    expect(alternativeRows()).toHaveLength(4)
    allTexts().forEach(text => expect(text).toHaveLength(20))
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('applies a preset to the passwords and the length field', async () => {
    const user = await renderGenerator()
    await user.click(screen.getByRole('button', { name: 'Max' }))
    expect(screen.getByRole('button', { name: 'Max' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('spinbutton', { name: 'Length' })).toHaveValue(32)
    allTexts().forEach(text => expect(text).toHaveLength(32))
  })

  it('leaves out a character type when its pill is turned off', async () => {
    const user = await renderGenerator()
    await user.click(screen.getByRole('button', { name: '0-9 numbers' }))
    expect(screen.getByRole('button', { name: '0-9 numbers' })).toHaveAttribute('aria-pressed', 'false')
    allTexts().forEach(text => expect(text).not.toMatch(/\d/))
  })

  it('keeps a pinned alternative when regenerating, and replaces everything else', async () => {
    const user = await renderGenerator()
    const before = allTexts()
    await user.click(within(alternativeRows()[0]).getByRole('button', { name: 'Pin to keep when regenerating' }))
    await user.click(regenerateButton())

    const after = allTexts()
    expect(after[1]).toBe(before[1])
    expect(within(alternativeRows()[0]).getByRole('button', { name: 'Unpin' })).toBeInTheDocument()
    ;[0, 2, 3, 4].forEach(i => expect(after[i]).not.toBe(before[i]))
  })

  it('regenerates on R, but not while typing in a field', async () => {
    const user = await renderGenerator()
    const first = mainText()
    await user.keyboard('r')
    const second = mainText()
    expect(second).not.toBe(first)

    await user.click(screen.getByRole('spinbutton', { name: 'Length' }))
    await user.keyboard('r')
    expect(mainText()).toBe(second)
  })

  it('loads the wordlist on first use of passphrase mode and clears pins', async () => {
    const user = await renderGenerator()
    await user.click(within(alternativeRows()[0]).getByRole('button', { name: 'Pin to keep when regenerating' }))
    await user.click(screen.getByRole('button', { name: 'Passphrase' }))

    await waitFor(() => expect(mainText()).toMatch(/^[A-Z][a-z]+(-[A-Z][a-z]+){4}$/))
    alternativeTexts().forEach(text => expect(text).toMatch(/^[A-Z][a-z]+(-[A-Z][a-z]+){4}$/))
    expect(screen.queryByRole('button', { name: 'Unpin' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Password' }))
    await user.click(screen.getByRole('button', { name: 'Passphrase' }))
    await waitFor(() => expect(mainText()).toContain('-'))
    expect(fetchMock.mock.calls.filter(([url]) => url === '/words.json')).toHaveLength(1)
  })

  it('falls back to password mode with a message if the wordlist cannot load', async () => {
    wordlistOk = false
    const user = await renderGenerator()
    await user.click(screen.getByRole('button', { name: 'Passphrase' }))

    expect(await screen.findByText('Could not load the passphrase wordlist')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Password' })).toHaveAttribute('aria-pressed', 'true')
    allTexts().forEach(text => expect(text).toHaveLength(20))
  })

  it('shows a breach result, and resets it when the password changes', async () => {
    const user = await renderGenerator()
    await user.click(within(mainCard()).getByRole('button', { name: 'Check breaches' }))
    expect(await within(mainCard()).findByText('Not breached')).toBeInTheDocument()

    await act(() => user.click(regenerateButton()))
    expect(within(mainCard()).getByText('Check breaches')).toBeInTheDocument()
  })
})
