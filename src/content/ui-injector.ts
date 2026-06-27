import { createElement, type ComponentType } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import '@styles/variables.css'
import '@styles/reset.css'

let root: Root | null = null

export function mountReactApp(container: HTMLElement, App: ComponentType): void {
  const mountPoint = document.createElement('div')
  mountPoint.id = 'meet-annotator-react-root'
  mountPoint.style.pointerEvents = 'none'
  container.appendChild(mountPoint)
  root = createRoot(mountPoint)
  root.render(createElement(App))
}

export function unmountReactApp(): void {
  root?.unmount()
  root = null
}
