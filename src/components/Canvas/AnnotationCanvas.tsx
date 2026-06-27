import { forwardRef, useEffect, useRef } from 'react'

interface AnnotationCanvasProps {
  onCanvasReady: (canvas: HTMLCanvasElement) => void
  drawingMode: boolean
}

export const AnnotationCanvas = forwardRef<HTMLCanvasElement, AnnotationCanvasProps>(
  ({ onCanvasReady, drawingMode }, ref) => {
    const localRef = useRef<HTMLCanvasElement>(null)
    const canvasRef = (ref as React.RefObject<HTMLCanvasElement> | null) ?? localRef

    useEffect(() => {
      if (canvasRef.current) {
        onCanvasReady(canvasRef.current)
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    return (
      <canvas
        ref={canvasRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          zIndex: 'var(--ma-z-canvas)' as unknown as number,
          pointerEvents: 'none',         // DrawingHandler manages this via setEnabled
          cursor: drawingMode ? 'crosshair' : 'default',
        }}
      />
    )
  },
)

AnnotationCanvas.displayName = 'AnnotationCanvas'
