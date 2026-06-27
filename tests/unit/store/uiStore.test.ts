import { describe, it, expect, beforeEach } from 'vitest'
import { useUIStore } from '@store/uiStore'

const getStore = () => useUIStore.getState()
const reset = () => useUIStore.setState({
  showToolbar: true,
  showNotifications: true,
  notifications: [],
  selectedTool: 'pen',
})

describe('uiStore', () => {
  beforeEach(reset)

  it('toggles toolbar', () => {
    expect(getStore().showToolbar).toBe(true)
    getStore().toggleToolbar()
    expect(getStore().showToolbar).toBe(false)
  })

  it('adds and removes notifications', () => {
    getStore().addNotification({ type: 'info', message: 'Hello', duration: 3000 })
    expect(getStore().notifications).toHaveLength(1)
    const id = getStore().notifications[0]!.id
    getStore().removeNotification(id)
    expect(getStore().notifications).toHaveLength(0)
  })

  it('selects tool', () => {
    getStore().selectTool('highlighter')
    expect(getStore().selectedTool).toBe('highlighter')
  })
})
