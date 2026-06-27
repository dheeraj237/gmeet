import type { ToolType } from '@types/annotation'
import styles from './AnnotationToolbar.module.css'

const TOOL_LABELS: Record<ToolType, string> = {
  pen: '✏️',
  highlighter: '🖌️',
  eraser: '🧹',
}

const TOOL_TITLES: Record<ToolType, string> = {
  pen: 'Pen',
  highlighter: 'Highlighter',
  eraser: 'Eraser',
}

interface ToolButtonProps {
  tool: ToolType
  active: boolean
  onClick: () => void
}

export function ToolButton({ tool, active, onClick }: ToolButtonProps) {
  return (
    <button
      className={`${styles.toolButton} ${active ? styles.toolButtonActive : ''}`}
      onClick={onClick}
      title={TOOL_TITLES[tool]}
      aria-pressed={active}
    >
      {TOOL_LABELS[tool]}
    </button>
  )
}
