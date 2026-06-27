import { extractMeetId, isMeetUrl } from '@utils/url-utils'
import { logger } from '@utils/logger'

type BackgroundMessage = { type: 'GET_TAB_INFO' }
type BackgroundResponse = { type: 'TAB_INFO'; tabId: number; meetId: string | null }

chrome.runtime.onMessage.addListener(
  (message: BackgroundMessage, sender, sendResponse) => {
    if (message.type === 'GET_TAB_INFO') {
      const tabId = sender.tab?.id ?? -1
      const meetId = extractMeetId(sender.tab?.url ?? '')
      sendResponse({ type: 'TAB_INFO', tabId, meetId } satisfies BackgroundResponse)
      return true // keep channel open for async response
    }
  },
)

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status !== 'complete' || !tab.url) return
  const active = isMeetUrl(tab.url)
  chrome.action
    .setIcon({
      tabId,
      path: {
        16: active ? 'icons/icon16.png' : 'icons/icon16.png',
        48: active ? 'icons/icon48.png' : 'icons/icon48.png',
      },
    })
    .catch(() => {
      // Icon may not exist during dev — ignore
    })
})

logger.log('Background service worker started')
