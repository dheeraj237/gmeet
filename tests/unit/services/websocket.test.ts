import { describe, it, expect, vi, beforeEach } from 'vitest'
import { WebSocketManager } from '@services/websocket'
import type { WSMessage } from '@types/messages'

const makeMessage = (type: WSMessage['type']): WSMessage => ({
  type,
  sessionId: 'sess-1',
  userId: 'user-1',
  payload: {},
  timestamp: 0,
})

describe('WebSocketManager', () => {
  let mockWs: {
    send: ReturnType<typeof vi.fn>
    close: ReturnType<typeof vi.fn>
    readyState: number
    onopen: (() => void) | null
    onmessage: ((e: { data: string }) => void) | null
    onclose: (() => void) | null
    onerror: ((e: unknown) => void) | null
  }

  beforeEach(() => {
    mockWs = {
      send: vi.fn(),
      close: vi.fn(),
      readyState: WebSocket.OPEN,
      onopen: null,
      onmessage: null,
      onclose: null,
      onerror: null,
    }
    vi.stubGlobal('WebSocket', vi.fn(() => {
      setTimeout(() => mockWs.onopen?.(), 0)
      return mockWs
    }))
  })

  it('queues messages when not connected and flushes on connect', async () => {
    mockWs.readyState = WebSocket.CONNECTING
    const mgr = new WebSocketManager()
    const connectPromise = mgr.connect('sess-1')

    mgr.send(makeMessage('stroke'))
    mgr.send(makeMessage('join'))

    mockWs.readyState = WebSocket.OPEN
    await connectPromise

    expect(mockWs.send).toHaveBeenCalledTimes(2)
  })

  it('calls registered message handlers', async () => {
    const mgr = new WebSocketManager()
    await mgr.connect('sess-1')

    const handler = vi.fn()
    mgr.onMessage(handler)

    const msg = makeMessage('clear')
    mockWs.onmessage?.({ data: JSON.stringify(msg) })

    expect(handler).toHaveBeenCalledWith(msg)
  })

  it('returns unsubscribe function that stops delivery', async () => {
    const mgr = new WebSocketManager()
    await mgr.connect('sess-1')

    const handler = vi.fn()
    const unsub = mgr.onMessage(handler)
    unsub()

    mockWs.onmessage?.({ data: JSON.stringify(makeMessage('clear')) })
    expect(handler).not.toHaveBeenCalled()
  })

  it('closes WebSocket on disconnect', async () => {
    const mgr = new WebSocketManager()
    await mgr.connect('sess-1')
    mgr.disconnect()
    expect(mockWs.close).toHaveBeenCalled()
  })
})
