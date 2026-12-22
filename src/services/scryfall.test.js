import { describe, it, expect, vi, afterEach } from 'vitest'
import { fetchCardsByIds } from './scryfall'

const ok = (cards) => ({ ok: true, json: async () => ({ data: cards }) })

describe('fetchCardsByIds', () => {
  afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers() })

  it('retries after a network failure and reports progress', async () => {
    vi.useFakeTimers() // skip the real 1s retry wait
    vi.spyOn(globalThis, 'fetch')
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce(ok([{ id: 'a', name: 'Forest' }]))
    const progress = vi.fn()

    const promise = fetchCardsByIds(['a'], progress)
    await vi.runAllTimersAsync()
    const result = await promise

    expect(fetch).toHaveBeenCalledTimes(2)
    expect(result.a.name).toBe('Forest')
    expect(progress).toHaveBeenLastCalledWith(1, 1)
  })

  it('does not retry a 400 error', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: false, status: 400, json: async () => ({ details: 'bad' }) })
    await expect(fetchCardsByIds(['a'])).rejects.toThrow('Scryfall error 400: bad')
    expect(fetch).toHaveBeenCalledTimes(1)
  })
})
