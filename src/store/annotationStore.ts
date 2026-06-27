import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import { v7 as uuidv7 } from 'uuid'
import type { AnnotationStoreState } from '@types/store'
import { DEFAULT_COLOR, DEFAULT_WIDTH, DEFAULT_TOOL, MAX_HISTORY_SIZE } from '@utils/constants'

export const useAnnotationStore = create<AnnotationStoreState>()(
  devtools(
    (set, get) => ({
      currentStroke: null,
      allStrokes: [],
      isDrawing: false,
      tool: {
        color: DEFAULT_COLOR,
        width: DEFAULT_WIDTH,
        toolType: DEFAULT_TOOL,
        isDrawing: false,
      },
      history: [],
      historyIndex: -1,

      startStroke: (point, userId, userName) => {
        const { tool } = get()
        const stroke = {
          id: uuidv7(),
          userId,
          userName,
          points: [point],
          color: tool.color,
          width: tool.width,
          toolType: tool.toolType,
          timestamp: Date.now(),
        }
        set({ currentStroke: stroke, isDrawing: true }, false, 'startStroke')
      },

      addPoint: (point) =>
        set(
          (state) => ({
            currentStroke: state.currentStroke
              ? { ...state.currentStroke, points: [...state.currentStroke.points, point] }
              : null,
          }),
          false,
          'addPoint',
        ),

      endStroke: () => {
        const { currentStroke, allStrokes, history, historyIndex } = get()
        if (!currentStroke) return
        const newStrokes = [...allStrokes, currentStroke]
        const newHistory = [...history.slice(0, historyIndex + 1), newStrokes].slice(
          -MAX_HISTORY_SIZE,
        )
        set(
          {
            allStrokes: newStrokes,
            currentStroke: null,
            isDrawing: false,
            history: newHistory,
            historyIndex: newHistory.length - 1,
          },
          false,
          'endStroke',
        )
      },

      clearCanvas: () =>
        set({ allStrokes: [], currentStroke: null, history: [], historyIndex: -1 }, false, 'clearCanvas'),

      undo: () => {
        const { historyIndex, history } = get()
        if (historyIndex <= 0) {
          set({ allStrokes: [], historyIndex: -1 }, false, 'undo')
          return
        }
        const newIndex = historyIndex - 1
        set({ allStrokes: history[newIndex]!, historyIndex: newIndex }, false, 'undo')
      },

      redo: () => {
        const { historyIndex, history } = get()
        if (historyIndex >= history.length - 1) return
        const newIndex = historyIndex + 1
        set({ allStrokes: history[newIndex]!, historyIndex: newIndex }, false, 'redo')
      },

      updateTool: (partial) =>
        set((state) => ({ tool: { ...state.tool, ...partial } }), false, 'updateTool'),

      syncRemoteStroke: (stroke) =>
        set(
          (state) => ({
            allStrokes: [...state.allStrokes.filter((s) => s.id !== stroke.id), stroke],
          }),
          false,
          'syncRemoteStroke',
        ),
    }),
    { name: 'annotation-store' },
  ),
)
