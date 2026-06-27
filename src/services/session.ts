import type { WSMessage } from '@types/messages'
import { WebSocketManager } from './websocket'
import { handleIncomingMessage } from './annotation-sync'
import { useSessionStore } from '@store/sessionStore'
import { logger } from '@utils/logger'

let wsManager: WebSocketManager | null = null

export function getWebSocketManager(): WebSocketManager | null {
  return wsManager
}

export function sendClear(userId: string, sessionId: string): void {
  if (!wsManager?.isConnected) return
  const message: WSMessage = {
    type: 'clear',
    sessionId,
    userId,
    payload: { clearedBy: userId },
    timestamp: Date.now(),
  }
  wsManager.send(message)
}

export function sendUndo(userId: string, sessionId: string): void {
  if (!wsManager?.isConnected) return
  const message: WSMessage = {
    type: 'undo',
    sessionId,
    userId,
    payload: {},
    timestamp: Date.now(),
  }
  wsManager.send(message)
}

export function sendToolbarEvent(action: 'open' | 'close', userId: string, sessionId: string): void {
  if (!wsManager?.isConnected) return
  const message: WSMessage = {
    type: 'toolbar_event',
    sessionId,
    userId,
    payload: { action },
    timestamp: Date.now(),
  }
  wsManager.send(message)
}

export async function setupSession(meetId: string): Promise<WebSocketManager> {
  // Use the meetId directly as the sessionId — all users in the same meeting
  // share the same URL code, so they naturally land in the same session.
  // No REST call needed: the WS join handler creates the session on the server
  // if it doesn't already exist.
  const { currentUserId, currentUserName } = useSessionStore.getState()
  useSessionStore.getState().setSessionId(meetId)

  wsManager = new WebSocketManager()
  await wsManager.connect(meetId)
  wsManager.onMessage(handleIncomingMessage)

  const joinMessage: WSMessage = {
    type: 'join',
    sessionId: meetId,
    userId: currentUserId,
    payload: {
      user: {
        userId: currentUserId,
        userName: currentUserName,
        isPresenter: false,
        joinedAt: Date.now(),
        canAnnotate: true,
      },
    },
    timestamp: Date.now(),
  }
  wsManager.send(joinMessage)

  logger.log(`[Session] Joined session ${meetId} as ${currentUserId}`)
  return wsManager
}

export function teardownSession(): void {
  wsManager?.disconnect()
  wsManager = null
}
