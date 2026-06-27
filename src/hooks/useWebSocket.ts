import { useEffect, useRef } from 'react'
import { WebSocketManager } from '@services/websocket'
import { handleIncomingMessage } from '@services/annotation-sync'
import { useSessionStore } from '@store/sessionStore'
import { logger } from '@utils/logger'

export function useWebSocket() {
  const wsRef = useRef<WebSocketManager | null>(null)
  const sessionId = useSessionStore((s) => s.sessionId)

  useEffect(() => {
    if (!sessionId) return
    const ws = new WebSocketManager()
    ws.connect(sessionId)
      .then(() => {
        ws.onMessage(handleIncomingMessage)
        wsRef.current = ws
        logger.log('WebSocket connected via hook')
      })
      .catch((err) => logger.error('WebSocket connect failed', err))

    return () => {
      ws.disconnect()
      wsRef.current = null
    }
  }, [sessionId])

  return wsRef
}
