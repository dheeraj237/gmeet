import '@testing-library/jest-dom'
import { vi } from 'vitest'

// Mock Chrome extension APIs
Object.defineProperty(globalThis, 'chrome', {
  value: {
    runtime: {
      sendMessage: vi.fn(),
      onMessage: { addListener: vi.fn(), removeListener: vi.fn() },
      connect: vi.fn(),
      lastError: null,
    },
    storage: {
      local: {
        get: vi.fn().mockResolvedValue({}),
        set: vi.fn().mockResolvedValue(undefined),
        remove: vi.fn().mockResolvedValue(undefined),
      },
    },
    tabs: {
      query: vi.fn(),
      sendMessage: vi.fn(),
      onUpdated: { addListener: vi.fn() },
    },
    action: {
      setIcon: vi.fn().mockResolvedValue(undefined),
    },
  } as unknown as typeof chrome,
  writable: true,
})
