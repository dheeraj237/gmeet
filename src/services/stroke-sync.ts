import type { Stroke } from '@types/annotation'
import { getWebSocketManager } from './session'
import { logger } from '@utils/logger'

// Sends a completed stroke to the server immediately for real-time collaboration.
// Local rendering is handled directly by DrawingHandler — no batching or debouncing here.
export function syncStroke(stroke: Stroke, sessionId: string): void {
  const ws = getWebSocketManager()
  if (!ws?.isConnected) {
    logger.warn('[StrokeSync] WebSocket not connected, stroke not sent:', stroke.id)
    return
  }
  ws.send({
    type: 'stroke',
    sessionId,
    userId: stroke.userId,
    payload: { stroke },
    timestamp: Date.now(),
  })
  logger.log(`[StrokeSync] Stroke sent to session ${sessionId}`)
}
