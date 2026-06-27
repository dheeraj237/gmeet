import { useRef, useEffect } from 'react'
import { AnnotationCanvas } from './Canvas/AnnotationCanvas'
import { AnnotationToolbar } from './AnnotationToolbar/AnnotationToolbar'
import { NotificationCenter } from './NotificationCenter/NotificationCenter'
import { StatusIndicator } from './StatusIndicator/StatusIndicator'
import { CanvasManager } from '@/content/canvas-manager'
import { DrawingHandler } from '@/content/drawing-handler'
import { useAnnotationStore } from '@store/annotationStore'
import { useUIStore } from '@store/uiStore'
import { useSessionStore } from '@store/sessionStore'
import { sendClear, sendUndo, sendToolbarEvent } from '@services/session'
import { syncStroke } from '@services/stroke-sync'
import styles from './AnnotationApp.module.css'

export function AnnotationApp() {
  const canvasManagerRef = useRef<CanvasManager | null>(null)
  const drawingHandlerRef = useRef<DrawingHandler | null>(null)
  const storeUnsubscribeRef = useRef<(() => void) | null>(null)

  const { allStrokes, tool, startStroke, addPoint, endStroke } = useAnnotationStore()
  const { showToolbar, drawingMode, toggleToolbar } = useUIStore()
  const { currentUserId, currentUserName, annotationsEnabled, sessionId } = useSessionStore()

  const handleCanvasReady = (canvas: HTMLCanvasElement) => {
    const cm = new CanvasManager(canvas, tool)
    canvasManagerRef.current = cm

    drawingHandlerRef.current = new DrawingHandler(
      canvas,
      {
        onStart: (pt) => startStroke(pt, currentUserId, currentUserName),
        onMove: (pt) => addPoint(pt),
        onEnd: () => endStroke(),
      },
      cm,
    )
    drawingHandlerRef.current.setEnabled(annotationsEnabled && drawingMode)

    // Redraw canvas whenever allStrokes reference changes.
    // Covers: remote strokes arriving, undo, clear, local stroke completion.
    let prevAllStrokes = useAnnotationStore.getState().allStrokes

    storeUnsubscribeRef.current = useAnnotationStore.subscribe((state) => {
      if (state.allStrokes === prevAllStrokes) return
      prevAllStrokes = state.allStrokes
      cm.clear()
      state.allStrokes.forEach((stroke) => cm.drawStroke(stroke))
    })
  }

  // Sync tool changes to CanvasManager
  useEffect(() => {
    canvasManagerRef.current?.updateToolState(tool)
  }, [tool])

  // Enable/disable drawing based on both annotationsEnabled and drawingMode
  useEffect(() => {
    drawingHandlerRef.current?.setEnabled(annotationsEnabled && drawingMode)
  }, [annotationsEnabled, drawingMode])

  // Send each newly completed stroke to the server immediately
  const lastSyncedCountRef = useRef(0)
  useEffect(() => {
    const newCount = allStrokes.length
    if (newCount > lastSyncedCountRef.current && sessionId) {
      const newStroke = allStrokes[newCount - 1]
      syncStroke(newStroke, sessionId)
    }
    lastSyncedCountRef.current = newCount
  }, [allStrokes, sessionId])

  // Broadcast clear and undo to other clients
  const lastStrokeCountRef = useRef(allStrokes.length)
  useEffect(() => {
    const prevCount = lastStrokeCountRef.current
    const currentCount = allStrokes.length
    if (sessionId) {
      if (currentCount === 0 && prevCount > 0) sendClear(currentUserId, sessionId)
      else if (currentCount < prevCount) sendUndo(currentUserId, sessionId)
    }
    lastStrokeCountRef.current = currentCount
  }, [allStrokes.length, currentUserId, sessionId])

  // Notify server when toolbar is toggled
  useEffect(() => {
    if (sessionId) sendToolbarEvent(showToolbar ? 'open' : 'close', currentUserId, sessionId)
  }, [showToolbar, currentUserId, sessionId])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      storeUnsubscribeRef.current?.()
      canvasManagerRef.current?.destroy()
      drawingHandlerRef.current?.destroy()
    }
  }, [])

  return (
    <>
      {showToolbar && <AnnotationCanvas onCanvasReady={handleCanvasReady} drawingMode={drawingMode} />}
      {showToolbar ? (
        <AnnotationToolbar />
      ) : (
        <button className={styles.toggleButton} onClick={toggleToolbar} title="Open annotation tools" aria-label="Open annotation tools">
          ✏️
        </button>
      )}
      <NotificationCenter />
      <StatusIndicator />
    </>
  )
}
