import { useState, useEffect } from 'react'

interface CanvasDimensions {
  width: number
  height: number
}

export function useCanvasDimensions(): CanvasDimensions {
  const [dimensions, setDimensions] = useState<CanvasDimensions>({
    width: window.innerWidth,
    height: window.innerHeight,
  })

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      setDimensions({ width: window.innerWidth, height: window.innerHeight })
    })
    observer.observe(document.body)
    return () => observer.disconnect()
  }, [])

  return dimensions
}
