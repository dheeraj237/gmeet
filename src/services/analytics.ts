import { logger } from '@utils/logger'

type AnalyticsEvent =
  | { name: 'session_started'; meetId: string }
  | { name: 'stroke_drawn'; toolType: string }
  | { name: 'canvas_cleared' }
  | { name: 'undo_performed' }
  | { name: 'error_occurred'; error: string }

export function track(event: AnalyticsEvent): void {
  logger.debug('Analytics:', event)
}
