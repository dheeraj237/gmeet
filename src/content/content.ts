import { extractMeetId } from '@utils/url-utils'
import { logger } from '@utils/logger'
import { createExtensionContainer, waitForElement } from './dom-utils'
import { setupSession, teardownSession } from '@services/session'
import { mountReactApp, unmountReactApp } from './ui-injector'

// Import at module level to avoid dynamic import preloading issues
import { AnnotationApp } from '../components/AnnotationApp'

class MeetAnnotationExtension {
  private container: HTMLDivElement | null = null

  async init(): Promise<void> {
    const meetId = extractMeetId(window.location.href)
    if (!meetId) {
      logger.warn('Not a valid Meet URL, skipping init')
      return
    }

    // Wait for Meet UI — fall through if it never appears
    try {
      await waitForElement('[jscontroller]', 15000)
    } catch {
      logger.warn('Meet UI selector not found, proceeding anyway')
    }

    this.container = createExtensionContainer()
    document.body.appendChild(this.container)

    // Session + WebSocket (fails gracefully if backend is unavailable)
    try {
      await setupSession(meetId)
    } catch (err) {
      logger.warn('Session setup failed (offline mode):', err)
    }

    mountReactApp(this.container, AnnotationApp)

    logger.log('Meet Annotator initialized for meeting', meetId)
  }

  destroy(): void {
    unmountReactApp()
    teardownSession()
    this.container?.remove()
    this.container = null
  }
}

const extension = new MeetAnnotationExtension()
extension.init().catch(logger.error)

// Handle popup requests for tab info
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GET_TAB_INFO') {
    const meetId = extractMeetId(window.location.href)
    sendResponse({ meetId })
    return true
  }
})

window.addEventListener('beforeunload', () => extension.destroy())
