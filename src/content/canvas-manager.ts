import type { Stroke, DrawingToolState } from '@types/annotation'
import { getCompositeOp, getAlpha } from '@utils/canvas-utils'

export class CanvasManager {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private tool: DrawingToolState
  private resizeObserver: ResizeObserver

  constructor(canvas: HTMLCanvasElement, initialTool: DrawingToolState) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d', { willReadFrequently: true })!
    this.tool = initialTool
    this.resizeObserver = new ResizeObserver(() => this.handleResize())
    this.resizeObserver.observe(document.body)
    this.setupCanvas()
  }

  private setupCanvas(): void {
    this.canvas.width = window.innerWidth
    this.canvas.height = window.innerHeight
    this.canvas.style.cssText = [
      'position: fixed',
      'top: 0',
      'left: 0',
      'width: 100vw',
      'height: 100vh',
      'pointer-events: none',
    ].join(';')
  }

  private handleResize(): void {
    const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height)
    const oldWidth = this.canvas.width
    const oldHeight = this.canvas.height

    this.canvas.width = window.innerWidth
    this.canvas.height = window.innerHeight

    // Restore via temp canvas to avoid stretching artifacts
    const tempCanvas = document.createElement('canvas')
    tempCanvas.width = oldWidth
    tempCanvas.height = oldHeight
    tempCanvas.getContext('2d')!.putImageData(imageData, 0, 0)
    this.ctx.drawImage(tempCanvas, 0, 0, this.canvas.width, this.canvas.height)
  }

  drawLine(
    from: { x: number; y: number },
    to: { x: number; y: number },
    tool?: DrawingToolState,
  ): void {
    const t = tool ?? this.tool
    this.ctx.save()
    this.ctx.globalCompositeOperation = getCompositeOp(t.toolType)
    this.ctx.globalAlpha = getAlpha(t.toolType)
    this.ctx.strokeStyle = t.color
    this.ctx.lineWidth = t.width
    this.ctx.lineCap = 'round'
    this.ctx.lineJoin = 'round'
    this.ctx.beginPath()
    this.ctx.moveTo(from.x, from.y)
    this.ctx.lineTo(to.x, to.y)
    this.ctx.stroke()
    this.ctx.restore()
  }

  drawStroke(stroke: Stroke): void {
    if (stroke.points.length < 2) return
    const strokeTool: DrawingToolState = {
      color: stroke.color,
      width: stroke.width,
      toolType: stroke.toolType,
      isDrawing: false,
    }
    for (let i = 1; i < stroke.points.length; i++) {
      this.drawLine(stroke.points[i - 1]!, stroke.points[i]!, strokeTool)
    }
  }

  clear(): void {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)
  }

  updateToolState(tool: DrawingToolState): void {
    this.tool = tool
  }

  drawStrokeIncremental(stroke: Stroke): void {
    if (stroke.points.length < 2) return
    const strokeTool: DrawingToolState = {
      color: stroke.color,
      width: stroke.width,
      toolType: stroke.toolType,
      isDrawing: false,
    }
    const lastIdx = stroke.points.length - 1
    this.drawLine(stroke.points[lastIdx - 1]!, stroke.points[lastIdx]!, strokeTool)
  }

  getCanvasDataURL(): string {
    return this.canvas.toDataURL('image/png')
  }

  destroy(): void {
    this.resizeObserver.disconnect()
  }
}
