import type { Stroke } from './annotation'

export interface SessionUser {
  userId: string
  userName: string
  isPresenter: boolean
  joinedAt: number
  canAnnotate: boolean
}

export interface AnnotationSession {
  sessionId: string
  meetId: string
  createdAt: number
  expiresAt: number
  presenterId: string
  presenterName: string
  annotationsEnabled: boolean
  participantCount: number
  strokes: Stroke[]
}
