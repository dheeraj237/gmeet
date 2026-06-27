import { CANVAS_Z_INDEX } from '@utils/constants'

export function waitForElement(selector: string, timeout = 10000): Promise<Element> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(selector)
    if (existing) { resolve(existing); return }

    const observer = new MutationObserver(() => {
      const el = document.querySelector(selector)
      if (el) { observer.disconnect(); resolve(el) }
    })

    observer.observe(document.body, { childList: true, subtree: true })

    setTimeout(() => {
      observer.disconnect()
      reject(new Error(`Timeout waiting for element: ${selector}`))
    }, timeout)
  })
}

export function createExtensionContainer(): HTMLDivElement {
  const container = document.createElement('div')
  container.id = 'meet-annotator-root'
  container.style.cssText = [
    'position: fixed',
    'top: 0',
    'left: 0',
    'width: 100vw',
    'height: 100vh',
    `z-index: ${CANVAS_Z_INDEX}`,
    'pointer-events: none',
    'overflow: hidden',
  ].join(';')
  return container
}
