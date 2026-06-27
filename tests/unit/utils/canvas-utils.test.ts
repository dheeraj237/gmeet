import { describe, it, expect } from 'vitest'
import { getCompositeOp, getAlpha } from '@utils/canvas-utils'

describe('getCompositeOp', () => {
  it('returns destination-out for eraser', () => {
    expect(getCompositeOp('eraser')).toBe('destination-out')
  })

  it('returns multiply for highlighter', () => {
    expect(getCompositeOp('highlighter')).toBe('multiply')
  })

  it('returns source-over for pen', () => {
    expect(getCompositeOp('pen')).toBe('source-over')
  })
})

describe('getAlpha', () => {
  it('returns 0.4 for highlighter', () => {
    expect(getAlpha('highlighter')).toBe(0.4)
  })

  it('returns 1.0 for pen', () => {
    expect(getAlpha('pen')).toBe(1.0)
  })

  it('returns 1.0 for eraser', () => {
    expect(getAlpha('eraser')).toBe(1.0)
  })
})
