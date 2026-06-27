// Configure backend URLs via environment variables:
// Development (mock server): VITE_WS_URL=ws://localhost:8080 VITE_API_URL=http://localhost:8080/api npm run build
// Production: VITE_WS_URL=wss://api.example.com VITE_API_URL=https://api.example.com/api npm run build
export const WS_URL = (import.meta.env['VITE_WS_URL'] as string | undefined) ?? 'ws://localhost:8080'
export const API_URL = (import.meta.env['VITE_API_URL'] as string | undefined) ?? 'http://localhost:8080/api'
export const MAX_RECONNECT_ATTEMPTS = 5
export const RECONNECT_DELAY_MS = 3000
export const CANVAS_Z_INDEX = 2147483645
export const TOOLBAR_Z_INDEX = 2147483646
export const DEFAULT_COLOR = '#ff0000'
export const DEFAULT_WIDTH = 3
export const DEFAULT_TOOL = 'pen' as const
export const MAX_HISTORY_SIZE = 50
