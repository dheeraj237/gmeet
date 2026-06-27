import { describe, it, expect, beforeEach } from 'vitest'
import { useAnnotationStore } from '@store/annotationStore'

const getStore = () => useAnnotationStore.getState()
const reset = () => useAnnotationStore.setState({
  currentStroke: null,
  allStrokes: [],
  isDrawing: false,
  history: [],
  historyIndex: -1,
})

describe('annotationStore', () => {
  beforeEach(reset)

  it('starts a stroke and adds the first point', () => {
    getStore().startStroke({ x: 10, y: 20 }, 'user1', 'Alice')
    expect(getStore().isDrawing).toBe(true)
    expect(getStore().currentStroke?.points).toHaveLength(1)
  })

  it('adds points to current stroke', () => {
    getStore().startStroke({ x: 0, y: 0 }, 'user1', 'Alice')
    getStore().addPoint({ x: 10, y: 10 })
    getStore().addPoint({ x: 20, y: 20 })
    expect(getStore().currentStroke?.points).toHaveLength(3)
  })

  it('commits stroke on endStroke', () => {
    getStore().startStroke({ x: 0, y: 0 }, 'user1', 'Alice')
    getStore().endStroke()
    expect(getStore().allStrokes).toHaveLength(1)
    expect(getStore().currentStroke).toBeNull()
    expect(getStore().isDrawing).toBe(false)
  })

  it('undo removes last stroke', () => {
    getStore().startStroke({ x: 0, y: 0 }, 'user1', 'Alice')
    getStore().endStroke()
    expect(getStore().allStrokes).toHaveLength(1)
    getStore().undo()
    expect(getStore().allStrokes).toHaveLength(0)
  })

  it('redo restores undone stroke', () => {
    getStore().startStroke({ x: 0, y: 0 }, 'user1', 'Alice')
    getStore().endStroke()
    getStore().undo()
    getStore().redo()
    expect(getStore().allStrokes).toHaveLength(1)
  })

  it('clearCanvas empties strokes and history', () => {
    getStore().startStroke({ x: 0, y: 0 }, 'user1', 'Alice')
    getStore().endStroke()
    getStore().clearCanvas()
    expect(getStore().allStrokes).toHaveLength(0)
    expect(getStore().history).toHaveLength(0)
  })

  it('syncRemoteStroke deduplicates by id', () => {
    const stroke = {
      id: 'remote-1', userId: 'user2', userName: 'Bob',
      points: [{ x: 1, y: 1 }], color: '#00f', width: 2,
      toolType: 'pen' as const, timestamp: 0,
    }
    getStore().syncRemoteStroke(stroke)
    getStore().syncRemoteStroke(stroke)
    expect(getStore().allStrokes).toHaveLength(1)
  })
})
