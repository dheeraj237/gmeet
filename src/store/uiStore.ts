import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import { v7 as uuidv7 } from 'uuid'
import { logger } from '@utils/logger'
import type { UIStoreState } from '@types/store'

export const useUIStore = create<UIStoreState>()(
  devtools(
    (set) => ({
      showToolbar: false,
      drawingMode: true,
      showNotifications: true,
      notifications: [],
      selectedTool: 'pen',
      toolbarPosition: { x: 0, y: 80 },

      toggleToolbar: () =>
        set((state) => {
          const newShowToolbar = !state.showToolbar
          logger.log('[Toolbar] toggled:', newShowToolbar ? 'open' : 'closed')
          // Reset to drawing mode when toolbar opens
          return { showToolbar: newShowToolbar, drawingMode: true }
        }, false, 'toggleToolbar'),

      toggleDrawingMode: () =>
        set((state) => {
          const newMode = !state.drawingMode
          logger.log('[Toolbar] drawing mode:', newMode ? 'draw' : 'pointer')
          return { drawingMode: newMode }
        }, false, 'toggleDrawingMode'),

      addNotification: (notification) =>
        set(
          (state) => ({
            notifications: [...state.notifications, { ...notification, id: uuidv7() }],
          }),
          false,
          'addNotification',
        ),

      removeNotification: (id) =>
        set(
          (state) => ({ notifications: state.notifications.filter((n) => n.id !== id) }),
          false,
          'removeNotification',
        ),

      selectTool: (tool) => set({ selectedTool: tool }, false, 'selectTool'),

      setToolbarPosition: (position) =>
        set({ toolbarPosition: position }, false, 'setToolbarPosition'),
    }),
    { name: 'ui-store' },
  ),
)
