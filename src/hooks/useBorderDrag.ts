import { useState, useCallback, useRef, useEffect } from 'react'

const TOOLBAR_WIDTH = 200
const TOOLBAR_HEIGHT = 400

export function useBorderDrag(initialPosition: { x: number; y: number } = { x: 0, y: 80 }) {
  const [position, setPosition] = useState(initialPosition)
  const [isDragging, setIsDragging] = useState(false)
  const dragOffsetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 })

  const handleMouseMove = useCallback(
    (event: MouseEvent) => {
      const rawX = event.clientX - dragOffsetRef.current.x
      const rawY = event.clientY - dragOffsetRef.current.y

      const clampedX = Math.max(0, Math.min(rawX, window.innerWidth - TOOLBAR_WIDTH))
      const clampedY = Math.max(0, Math.min(rawY, window.innerHeight - TOOLBAR_HEIGHT))

      setPosition({ x: clampedX, y: clampedY })
    },
    [],
  )

  const handleMouseUp = useCallback(() => {
    setIsDragging(false)

    setPosition((currentPos) => {
      const distLeft = currentPos.x
      const distRight = window.innerWidth - currentPos.x - TOOLBAR_WIDTH
      const distTop = currentPos.y
      const distBottom = window.innerHeight - currentPos.y - TOOLBAR_HEIGHT

      const minDist = Math.min(distLeft, distRight, distTop, distBottom)

      let snappedPos = { ...currentPos }
      if (minDist === distLeft) {
        snappedPos.x = 0
      } else if (minDist === distRight) {
        snappedPos.x = window.innerWidth - TOOLBAR_WIDTH
      } else if (minDist === distTop) {
        snappedPos.y = 0
      } else if (minDist === distBottom) {
        snappedPos.y = window.innerHeight - TOOLBAR_HEIGHT
      }

      return snappedPos
    })

    document.removeEventListener('mousemove', handleMouseMove)
    document.removeEventListener('mouseup', handleMouseUp)
  }, [handleMouseMove])

  const handleDragStart = useCallback(
    (event: React.MouseEvent<HTMLElement>) => {
      setIsDragging(true)
      dragOffsetRef.current = {
        x: event.clientX - position.x,
        y: event.clientY - position.y,
      }
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
    },
    [position.x, position.y, handleMouseMove, handleMouseUp],
  )

  useEffect(() => {
    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [handleMouseMove, handleMouseUp])

  return { position, isDragging, handleDragStart }
}
