import type { Point } from '@types/annotation'
import type { CanvasManager } from './canvas-manager'

export interface DrawingCallbacks {
  onStart: (point: Point) => void
  onMove: (point: Point) => void
  onEnd: () => void
}

export class DrawingHandler {
  private canvas: HTMLCanvasElement
  private callbacks: DrawingCallbacks
  private active = false
  private cleanupFns: Array<() => void> = []
  private canvasManager: CanvasManager | null = null
  private lastPoint: Point | null = null

  constructor(canvas: HTMLCanvasElement, callbacks: DrawingCallbacks, canvasManager?: CanvasManager) {
    this.canvas = canvas
    this.callbacks = callbacks
    this.canvasManager = canvasManager ?? null
    this.attachListeners()
  }

  setCanvasManager(cm: CanvasManager): void {
    this.canvasManager = cm
  }

  private getPoint(e: MouseEvent | TouchEvent): Point {
    const rect = this.canvas.getBoundingClientRect()
    const clientX = 'touches' in e ? e.touches[0]!.clientX : (e as MouseEvent).clientX
    const clientY = 'touches' in e ? e.touches[0]!.clientY : (e as MouseEvent).clientY
    return { x: clientX - rect.left, y: clientY - rect.top }
  }

  private attachListeners(): void {
    const onDown = (e: MouseEvent | TouchEvent) => {
      e.preventDefault()
      this.active = true
      const point = this.getPoint(e)
      this.lastPoint = point
      this.callbacks.onStart(point)
    }
    const onMove = (e: MouseEvent | TouchEvent) => {
      if (!this.active) return
      e.preventDefault()
      const point = this.getPoint(e)

      // Draw directly to canvas for instant feedback
      if (this.canvasManager && this.lastPoint) {
        this.canvasManager.drawLine(this.lastPoint, point)
      }
      this.lastPoint = point

      this.callbacks.onMove(point)
    }
    const onUp = () => {
      if (!this.active) return
      this.active = false
      this.lastPoint = null
      this.callbacks.onEnd()
    }

    this.canvas.addEventListener('mousedown', onDown)
    this.canvas.addEventListener('mousemove', onMove)
    this.canvas.addEventListener('mouseup', onUp)
    this.canvas.addEventListener('mouseleave', onUp)
    this.canvas.addEventListener('touchstart', onDown, { passive: false })
    this.canvas.addEventListener('touchmove', onMove, { passive: false })
    this.canvas.addEventListener('touchend', onUp)

    this.cleanupFns = [
      () => this.canvas.removeEventListener('mousedown', onDown),
      () => this.canvas.removeEventListener('mousemove', onMove),
      () => this.canvas.removeEventListener('mouseup', onUp),
      () => this.canvas.removeEventListener('mouseleave', onUp),
      () => this.canvas.removeEventListener('touchstart', onDown),
      () => this.canvas.removeEventListener('touchmove', onMove),
      () => this.canvas.removeEventListener('touchend', onUp),
    ]
  }

  setEnabled(enabled: boolean): void {
    this.canvas.style.pointerEvents = enabled ? 'auto' : 'none'
  }

  destroy(): void {
    this.cleanupFns.forEach((fn) => fn())
    this.cleanupFns = []
  }
}
