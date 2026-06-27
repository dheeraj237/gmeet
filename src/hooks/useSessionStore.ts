import { useSessionStore as _useSessionStore } from '@store/sessionStore'

export const useCurrentUser = () =>
  _useSessionStore((s) => ({
    userId: s.currentUserId,
    userName: s.currentUserName,
    isPresenter: s.isPresenter,
  }))

export const useSessionId = () => _useSessionStore((s) => s.sessionId)
export const useAnnotationsEnabled = () => _useSessionStore((s) => s.annotationsEnabled)
export const useSessionUsers = () => _useSessionStore((s) => s.users)
