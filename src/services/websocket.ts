import type { WSMessage } from '@types/messages'
import { MAX_RECONNECT_ATTEMPTS, RECONNECT_DELAY_MS, WS_URL } from '@utils/constants'
import { logger } from '@utils/logger'

type MessageHandler = (message: WSMessage) => void

export class WebSocketManager {
  private ws: WebSocket | null = null
  private sessionId: string | null = null
  private messageQueue: WSMessage[] = []
  private handlers: Set<MessageHandler> = new Set()
  private reconnectAttempts = 0
  private destroyed = false

  get isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN
  }

  async connect(sessionId: string): Promise<void> {
    this.sessionId = sessionId
    this.destroyed = false
    return this.attemptConnect()
  }

  private attemptConnect(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(`${WS_URL}/ws/${this.sessionId}`)

      this.ws.onopen = () => {
        this.reconnectAttempts = 0
        this.flushQueue()
        resolve()
      }

      this.ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data as string) as WSMessage
          this.handlers.forEach((h) => h(message))
        } catch (e) {
          logger.error('Failed to parse WS message', e)
        }
      }

      this.ws.onclose = () => {
        if (!this.destroyed && this.reconnectAttempts < MAX_RECONNECT_ATTEMPTS) {
          this.reconnectAttempts++
          const delay = RECONNECT_DELAY_MS * this.reconnectAttempts
          logger.log(`Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts})`)
          setTimeout(() => this.attemptConnect().catch(logger.error), delay)
        }
      }

      this.ws.onerror = (e) => {
        logger.error('WS error', e)
        reject(e)
      }
    })
  }

  send(message: WSMessage): void {
    if (this.isConnected) {
      this.ws!.send(JSON.stringify(message))
    } else {
      this.messageQueue.push(message)
    }
  }

  onMessage(handler: MessageHandler): () => void {
    this.handlers.add(handler)
    return () => this.handlers.delete(handler)
  }

  private flushQueue(): void {
    while (this.messageQueue.length > 0) {
      const msg = this.messageQueue.shift()!
      this.send(msg)
    }
  }

  disconnect(): void {
    this.destroyed = true
    this.ws?.close()
    this.ws = null
  }
}
