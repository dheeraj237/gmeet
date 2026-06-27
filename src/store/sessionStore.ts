import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import { v7 as uuidv7 } from 'uuid'
import type { SessionStoreState } from '@types/store'

export const useSessionStore = create<SessionStoreState>()(
  devtools(
    persist(
      (set, get) => ({
        sessionId: null,
        meetId: null,
        currentUserId: uuidv7(),
        currentUserName: 'Anonymous',
        isPresenter: false,
        users: [],
        annotationsEnabled: true,

        setSessionId: (meetId) => {
          set({ sessionId: meetId, meetId }, false, 'setSessionId')
        },

        setAnnotationsEnabled: (enabled) =>
          set({ annotationsEnabled: enabled }, false, 'setAnnotationsEnabled'),

        addUser: (user) =>
          set(
            (state) => ({
              users: [...state.users.filter((u) => u.userId !== user.userId), user],
            }),
            false,
            'addUser',
          ),

        removeUser: (userId) =>
          set(
            (state) => ({ users: state.users.filter((u) => u.userId !== userId) }),
            false,
            'removeUser',
          ),

        setPresenter: (userId) =>
          set(
            (state) => ({
              isPresenter: state.currentUserId === userId,
              users: state.users.map((u) => ({ ...u, isPresenter: u.userId === userId })),
            }),
            false,
            'setPresenter',
          ),
      }),
      {
        name: 'meet-annotator-session',
        partialize: (state) => ({
          currentUserId: state.currentUserId,
          currentUserName: state.currentUserName,
        }),
      },
    ),
    { name: 'session-store' },
  ),
)
