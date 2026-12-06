import { afterEach, describe, expect, it, vi } from 'vitest'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.resetModules()
})

async function freshModule() {
  return import('../wordlist')
}

describe('loadWordlist', () => {
  it('fetches /words.json once and reuses the result', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ['alpha', 'beta'] })
    vi.stubGlobal('fetch', fetchMock)
    const { loadWordlist } = await freshModule()

    expect(await loadWordlist()).toEqual(['alpha', 'beta'])
    expect(await loadWordlist()).toEqual(['alpha', 'beta'])
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock).toHaveBeenCalledWith('/words.json')
  })

  it('retries after a failed request instead of caching the failure', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 503 })
      .mockResolvedValueOnce({ ok: true, json: async () => ['gamma'] })
    vi.stubGlobal('fetch', fetchMock)
    const { loadWordlist } = await freshModule()

    await expect(loadWordlist()).rejects.toThrow('503')
    expect(await loadWordlist()).toEqual(['gamma'])
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })
})
