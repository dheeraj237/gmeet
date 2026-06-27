import type { Stroke, DrawingToolState, ToolType, Point } from './annotation'
import type { SessionUser } from './session'

export interface Notification {
  id: string
  type: 'info' | 'success' | 'warning' | 'error'
  message: string
  duration: number
  action?: { label: string; onClick: () => void }
}

export interface AnnotationStoreState {
  currentStroke: Stroke | null
  allStrokes: Stroke[]
  isDrawing: boolean
  tool: DrawingToolState
  history: Stroke[][]
  historyIndex: number
  startStroke: (point: Point, userId: string, userName: string) => void
  addPoint: (point: Point) => void
  endStroke: () => void
  clearCanvas: () => void
  undo: () => void
  redo: () => void
  updateTool: (partial: Partial<DrawingToolState>) => void
  syncRemoteStroke: (stroke: Stroke) => void
}

export interface SessionStoreState {
  sessionId: string | null
  meetId: string | null
  currentUserId: string
  currentUserName: string
  isPresenter: boolean
  users: SessionUser[]
  annotationsEnabled: boolean
  setSessionId: (meetId: string) => void
  setAnnotationsEnabled: (enabled: boolean) => void
  addUser: (user: SessionUser) => void
  removeUser: (userId: string) => void
  setPresenter: (userId: string) => void
}

export interface UIStoreState {
  showToolbar: boolean
  drawingMode: boolean
  showNotifications: boolean
  notifications: Notification[]
  selectedTool: ToolType
  toolbarPosition: { x: number; y: number }
  toggleToolbar: () => void
  toggleDrawingMode: () => void
  addNotification: (notification: Omit<Notification, 'id'>) => void
  removeNotification: (id: string) => void
  selectTool: (tool: ToolType) => void
  setToolbarPosition: (position: { x: number; y: number }) => void
}
