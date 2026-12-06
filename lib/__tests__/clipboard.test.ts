import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

let writeText: ReturnType<typeof vi.fn>

beforeEach(() => {
  vi.useFakeTimers()
  vi.resetModules()
  localStorage.clear()
  writeText = vi.fn().mockResolvedValue(undefined)
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
  vi.spyOn(document, 'hasFocus').mockReturnValue(true)
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

const load = () => import('../clipboard')

describe('copyToClipboard', () => {
  it('copies and leaves the clipboard alone when auto-clear is off', async () => {
    const { copyToClipboard } = await load()
    await copyToClipboard('secret')
    vi.advanceTimersByTime(60_000)
    expect(writeText.mock.calls).toEqual([['secret']])
  })

  it('clears the clipboard 30 seconds after copying when auto-clear is on', async () => {
    localStorage.setItem('securegen-clear-clipboard', 'true')
    const { copyToClipboard } = await load()
    await copyToClipboard('secret')
    vi.advanceTimersByTime(29_999)
    expect(writeText).toHaveBeenCalledTimes(1)
    vi.advanceTimersByTime(1)
    expect(writeText).toHaveBeenLastCalledWith('')
  })

  it('restarts the countdown on each copy', async () => {
    localStorage.setItem('securegen-clear-clipboard', 'true')
    const { copyToClipboard } = await load()
    await copyToClipboard('first')
    vi.advanceTimersByTime(20_000)
    await copyToClipboard('second')
    vi.advanceTimersByTime(20_000)
    expect(writeText.mock.calls).toEqual([['first'], ['second']])
    vi.advanceTimersByTime(10_000)
    expect(writeText).toHaveBeenLastCalledWith('')
  })

  it('skips the clear if the page is not focused', async () => {
    localStorage.setItem('securegen-clear-clipboard', 'true')
    vi.mocked(document.hasFocus).mockReturnValue(false)
    const { copyToClipboard } = await load()
    await copyToClipboard('secret')
    vi.advanceTimersByTime(30_000)
    expect(writeText.mock.calls).toEqual([['secret']])
  })
})

describe('useAutoClearSetting', () => {
  it('is off by default, and toggling stores the choice and cancels a pending clear', async () => {
    const { copyToClipboard, useAutoClearSetting } = await load()
    const { result } = renderHook(() => useAutoClearSetting())
    expect(result.current.hydrated).toBe(true)
    expect(result.current.enabled).toBe(false)

    act(() => result.current.toggle())
    expect(result.current.enabled).toBe(true)
    expect(localStorage.getItem('securegen-clear-clipboard')).toBe('true')

    await copyToClipboard('secret')
    act(() => result.current.toggle())
    vi.advanceTimersByTime(30_000)
    expect(writeText.mock.calls).toEqual([['secret']])
  })
})
