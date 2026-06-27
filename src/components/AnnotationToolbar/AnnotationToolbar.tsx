import { useAnnotationStore } from '@store/annotationStore'
import { useUIStore } from '@store/uiStore'
import { useBorderDrag } from '@hooks/useBorderDrag'
import { ToolButton } from './ToolButton'
import { ColorPicker } from './ColorPicker'
import { PenWidthSlider } from './PenWidthSlider'
import type { ToolType } from '@types/annotation'
import styles from './AnnotationToolbar.module.css'

export function AnnotationToolbar() {
  const { tool, updateTool, clearCanvas, undo, redo } = useAnnotationStore()
  const { selectedTool, selectTool, toggleToolbar, toggleDrawingMode, drawingMode, toolbarPosition, addNotification } = useUIStore()
  const { position, isDragging, handleDragStart } = useBorderDrag(toolbarPosition)

  const handleSelectTool = (t: ToolType) => {
    selectTool(t)
    updateTool({ toolType: t })
    const toolNames = { pen: 'Pen', highlighter: 'Highlighter', eraser: 'Eraser' }
    addNotification({
      type: 'info',
      message: `${toolNames[t]} selected`,
      duration: 1500,
    })
  }

  const handleClearCanvas = () => {
    clearCanvas()
    addNotification({
      type: 'success',
      message: 'Canvas cleared',
      duration: 1500,
    })
  }

  const handleUndo = () => {
    undo()
    addNotification({
      type: 'info',
      message: 'Undo',
      duration: 800,
    })
  }

  const handleRedo = () => {
    redo()
    addNotification({
      type: 'info',
      message: 'Redo',
      duration: 800,
    })
  }

  return (
    <div
      className={styles.toolbar}
      style={{
        position: 'fixed',
        left: `${position.x}px`,
        top: `${position.y}px`,
        cursor: isDragging ? 'grabbing' : 'auto',
      }}
      role="toolbar"
      aria-label="Annotation tools"
    >
      <div className={styles.header}>
        <div className={styles.dragHandle} onMouseDown={handleDragStart} title="Drag to move toolbar">⋮⋮</div>
        <button
          className={`${styles.modeButton} ${drawingMode ? styles.modeButtonDraw : styles.modeButtonPointer}`}
          onClick={toggleDrawingMode}
          title={drawingMode ? 'Switch to pointer mode (interact with page)' : 'Switch to draw mode'}
          aria-label={drawingMode ? 'Pointer mode' : 'Draw mode'}
        >
          {drawingMode ? '✏️' : '🖱️'}
        </button>
        <button className={styles.closeButton} onClick={toggleToolbar} title="Close annotation tools" aria-label="Close">
          ✕
        </button>
      </div>

      {!drawingMode && (
        <div className={styles.pointerBanner}>
          Pointer mode — click anywhere on page
        </div>
      )}

      <ToolButton tool="pen" active={selectedTool === 'pen'} onClick={() => handleSelectTool('pen')} />
      <ToolButton tool="highlighter" active={selectedTool === 'highlighter'} onClick={() => handleSelectTool('highlighter')} />
      <ToolButton tool="eraser" active={selectedTool === 'eraser'} onClick={() => handleSelectTool('eraser')} />

      <div className={styles.divider} />

      <ColorPicker color={tool.color} onChange={(color) => updateTool({ color })} />

      <div className={styles.divider} />

      <PenWidthSlider width={tool.width} onChange={(width) => updateTool({ width })} />

      <div className={styles.divider} />

      <button className={styles.actionButton} onClick={handleUndo} title="Undo (Ctrl+Z)">↩</button>
      <button className={styles.actionButton} onClick={handleRedo} title="Redo (Ctrl+Y)">↪</button>
      <button className={styles.actionButton} onClick={handleClearCanvas} title="Clear canvas">🗑️</button>
    </div>
  )
}
