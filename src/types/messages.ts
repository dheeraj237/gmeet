import type { Stroke } from './annotation'
import type { SessionUser } from './session'

export type WSMessageType =
  | 'stroke'
  | 'join'
  | 'leave'
  | 'clear'
  | 'undo'
  | 'sync'
  | 'error'
  | 'ping'
  | 'pong'
  | 'toolbar_event'

export interface WSMessage {
  type: WSMessageType
  sessionId: string
  userId: string
  payload: StrokePayload | JoinPayload | ClearPayload | SyncPayload | Record<string, unknown>
  timestamp: number
}

export interface StrokePayload {
  stroke: Stroke
}

export interface JoinPayload {
  user: SessionUser
}

export interface ClearPayload {
  clearedBy: string
}

export interface SyncPayload {
  strokes: Stroke[]
  users: SessionUser[]
}
