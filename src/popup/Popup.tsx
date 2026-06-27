import { useEffect, useState } from 'react'
import styles from './styles.module.css'

interface TabInfo {
  meetId: string | null
  isActive: boolean
}

export function Popup() {
  const [tabInfo, setTabInfo] = useState<TabInfo>({ meetId: null, isActive: false })

  useEffect(() => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0]
      if (!tab?.id) return
      chrome.tabs.sendMessage(
        tab.id,
        { type: 'GET_TAB_INFO' },
        (response: { meetId: string | null } | undefined) => {
          if (chrome.runtime.lastError) return
          setTabInfo({ meetId: response?.meetId ?? null, isActive: !!response?.meetId })
        },
      )
    })
  }, [])

  return (
    <div className={styles.popup}>
      <div className={styles.header}>
        <span className={styles.logo}>✏️</span>
        <span className={styles.title}>Meet Annotator</span>
      </div>

      <div className={styles.body}>
        {tabInfo.isActive ? (
          <p className={styles.status}>
            🟢 Active in meeting <code>{tabInfo.meetId}</code>
          </p>
        ) : (
          <p className={styles.status}>
            ⚪ Open a Google Meet to start annotating
          </p>
        )}
      </div>

      <div className={styles.footer}>
        <span>v1.0.0</span>
      </div>
    </div>
  )
}
