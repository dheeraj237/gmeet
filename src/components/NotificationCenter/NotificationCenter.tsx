import { useEffect } from 'react'
import { useUIStore } from '@store/uiStore'
import styles from './NotificationCenter.module.css'

export function NotificationCenter() {
  const { notifications, removeNotification } = useUIStore()

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = []
    notifications.forEach((n) => {
      if (n.duration > 0) {
        timers.push(setTimeout(() => removeNotification(n.id), n.duration))
      }
    })
    return () => timers.forEach(clearTimeout)
  }, [notifications, removeNotification])

  if (notifications.length === 0) return null

  return (
    <div className={styles.container} role="log" aria-live="polite">
      {notifications.map((n) => (
        <div key={n.id} className={`${styles.notification} ${styles[n.type]}`}>
          <span>{n.message}</span>
          <button className={styles.dismissBtn} onClick={() => removeNotification(n.id)} aria-label="Dismiss">
            ×
          </button>
        </div>
      ))}
    </div>
  )
}
