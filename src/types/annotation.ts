export type Point = { x: number; y: number }
export type ToolType = 'pen' | 'highlighter' | 'eraser'

export interface Stroke {
  id: string
  userId: string
  userName: string
  points: Point[]
  color: string
  width: number
  timestamp: number
  toolType: ToolType
}

export interface DrawingToolState {
  color: string
  width: number
  toolType: ToolType
  isDrawing: boolean
}
