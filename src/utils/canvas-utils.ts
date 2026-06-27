import type { ToolType } from '@types/annotation'

export function getCompositeOp(toolType: ToolType): GlobalCompositeOperation {
  switch (toolType) {
    case 'eraser': return 'destination-out'
    case 'highlighter': return 'multiply'
    default: return 'source-over'
  }
}

export function getAlpha(toolType: ToolType): number {
  return toolType === 'highlighter' ? 0.4 : 1.0
}

export function getEventPoint(
  e: MouseEvent | TouchEvent,
  canvas: HTMLCanvasElement,
): { x: number; y: number } {
  const rect = canvas.getBoundingClientRect()
  const clientX = 'touches' in e ? e.touches[0]!.clientX : (e as MouseEvent).clientX
  const clientY = 'touches' in e ? e.touches[0]!.clientY : (e as MouseEvent).clientY
  return {
    x: (clientX - rect.left) * (canvas.width / rect.width),
    y: (clientY - rect.top) * (canvas.height / rect.height),
  }
}
