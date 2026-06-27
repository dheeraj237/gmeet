import { describe, it, expect, vi } from 'vitest'
import { withRetry } from '@utils/retry'

describe('withRetry', () => {
  it('resolves immediately on first success', async () => {
    const fn = vi.fn().mockResolvedValue('ok')
    const result = await withRetry(fn, 3, 0)
    expect(result).toBe('ok')
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('retries on failure and eventually succeeds', async () => {
    const fn = vi.fn()
      .mockRejectedValueOnce(new Error('fail'))
      .mockResolvedValue('ok')
    const result = await withRetry(fn, 3, 0)
    expect(result).toBe('ok')
    expect(fn).toHaveBeenCalledTimes(2)
  })

  it('throws after maxAttempts failures', async () => {
    const fn = vi.fn().mockRejectedValue(new Error('always fail'))
    await expect(withRetry(fn, 3, 0)).rejects.toThrow('always fail')
    expect(fn).toHaveBeenCalledTimes(3)
  })

  it('calls onRetry callback on each failure', async () => {
    const fn = vi.fn().mockRejectedValue(new Error('fail'))
    const onRetry = vi.fn()
    await expect(withRetry(fn, 2, 0, onRetry)).rejects.toThrow()
    expect(onRetry).toHaveBeenCalledTimes(2)
  })
})
