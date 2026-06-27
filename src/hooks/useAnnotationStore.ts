import { useAnnotationStore as _useAnnotationStore } from '@store/annotationStore'

export const useDrawingTool = () => _useAnnotationStore((s) => s.tool)
export const useAllStrokes = () => _useAnnotationStore((s) => s.allStrokes)
export const useIsDrawing = () => _useAnnotationStore((s) => s.isDrawing)
export const useAnnotationActions = () =>
  _useAnnotationStore((s) => ({
    startStroke: s.startStroke,
    addPoint: s.addPoint,
    endStroke: s.endStroke,
    clearCanvas: s.clearCanvas,
    undo: s.undo,
    redo: s.redo,
    updateTool: s.updateTool,
    syncRemoteStroke: s.syncRemoteStroke,
  }))
