import { useSessionStore } from '@store/sessionStore'
import styles from './StatusIndicator.module.css'

export function StatusIndicator() {
  const { sessionId, users } = useSessionStore()
  const status = sessionId ? 'connected' : 'disconnected'
  const statusText = status === 'connected' ? `${users.length + 1} annotators` : 'Connecting…'

  return (
    <div className={styles.indicator} title={`Session: ${sessionId ?? 'none'}`}>
      <span className={`${styles.dot} ${styles[status]}`} />
      <span>{statusText}</span>
    </div>
  )
}
