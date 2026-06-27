import type { WSMessage, StrokePayload, JoinPayload, SyncPayload } from '@types/messages'
import { useAnnotationStore } from '@store/annotationStore'
import { useSessionStore } from '@store/sessionStore'
import { logger } from '@utils/logger'

export function handleIncomingMessage(message: WSMessage): void {
  const { syncRemoteStroke, clearCanvas, undo } = useAnnotationStore.getState()
  const { addUser, removeUser, currentUserId } = useSessionStore.getState()

  // Ignore messages we sent ourselves — already applied locally
  if (message.userId === currentUserId) return

  switch (message.type) {
    case 'stroke': {
      const { stroke } = message.payload as StrokePayload
      logger.log(`[Sync] Remote stroke from ${message.userId}`)
      syncRemoteStroke(stroke)
      break
    }

    case 'sync': {
      // Full state sync sent by server when joining an existing session
      const { strokes } = message.payload as SyncPayload
      logger.log(`[Sync] Session state received: ${strokes.length} existing stroke(s)`)
      strokes.forEach((stroke) => syncRemoteStroke(stroke))
      break
    }

    case 'join': {
      const { user } = message.payload as JoinPayload
      addUser(user)
      logger.log(`[Sync] User joined: ${user.name}`)
      break
    }

    case 'leave':
      removeUser(message.userId)
      logger.log(`[Sync] User left: ${message.userId}`)
      break

    case 'clear':
      logger.log(`[Sync] Canvas cleared by ${message.userId}`)
      clearCanvas()
      break

    case 'undo':
      logger.log(`[Sync] Undo by ${message.userId}`)
      undo()
      break
  }
}
