import express from 'express'
import { WebSocketServer } from 'ws'
import { createServer } from 'http'
import cors from 'cors'
import { v4 as uuidv4 } from 'uuid'

const app = express()
const server = createServer(app)
const wss = new WebSocketServer({
  noServer: true,
})

app.use(cors())
app.use(express.json())

// Handle WebSocket upgrade
server.on('upgrade', (request, socket, head) => {
  const pathname = new URL(request.url, `http://${request.headers.host}`).pathname

  if (pathname.startsWith('/ws/')) {
    wss.handleUpgrade(request, socket, head, (ws) => {
      const sessionId = pathname.slice(4) // Extract sessionId from /ws/{sessionId}
      ws.sessionId = sessionId
      wss.emit('connection', ws, request)
    })
  } else {
    socket.destroy()
  }
})

// In-memory store
const sessions = new Map()
const userConnections = new Map()

// Session structure: { id, strokes: [], users: {}, createdAt }
class Session {
  constructor(id) {
    this.id = id
    this.strokes = []
    this.users = new Map()
    this.createdAt = Date.now()
  }

  addStroke(stroke) {
    this.strokes.push(stroke)
    // Keep only last 1000 strokes to prevent memory bloat
    if (this.strokes.length > 1000) {
      this.strokes.shift()
    }
  }

  addUser(userId, user) {
    this.users.set(userId, user)
  }

  removeUser(userId) {
    this.users.delete(userId)
  }

  clear() {
    this.strokes = []
  }

  getState() {
    return {
      strokes: this.strokes,
      users: Array.from(this.users.values()),
    }
  }
}

// REST Endpoints
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() })
})

app.post('/api/sessions', (req, res) => {
  // Support both sessionId (direct) and meetId (from extension)
  const { sessionId, meetId, userId } = req.body
  const id = sessionId || meetId || uuidv4()

  if (!sessions.has(id)) {
    sessions.set(id, new Session(id))
  }

  res.json({
    sessionId: id,
    createdAt: sessions.get(id).createdAt,
  })
})

app.get('/api/sessions/:sessionId', (req, res) => {
  const session = sessions.get(req.params.sessionId)

  if (!session) {
    return res.status(404).json({ error: 'Session not found' })
  }

  res.json(session.getState())
})

app.post('/api/sessions/:sessionId/clear', (req, res) => {
  const session = sessions.get(req.params.sessionId)

  if (!session) {
    return res.status(404).json({ error: 'Session not found' })
  }

  session.clear()
  broadcast(req.params.sessionId, {
    type: 'clear',
    sessionId: req.params.sessionId,
    userId: 'system',
    payload: { clearedBy: 'system' },
    timestamp: Date.now(),
  })

  res.json({ success: true })
})

app.delete('/api/sessions/:sessionId', (req, res) => {
  sessions.delete(req.params.sessionId)
  res.json({ success: true })
})

// WebSocket handling
wss.on('connection', (ws) => {
  const connectionId = uuidv4()
  const currentSessionId = ws.sessionId
  let currentUserId = null

  console.log(`[WS] Client connected: ${connectionId} to session ${currentSessionId}`)

  ws.on('message', (data) => {
    try {
      const message = JSON.parse(data)
      handleWSMessage(ws, message, connectionId, currentSessionId)

      if (message.type === 'join') {
        currentUserId = message.userId
      }
    } catch (error) {
      console.error('[WS] Message parse error:', error)
      ws.send(
        JSON.stringify({
          type: 'error',
          payload: { message: 'Invalid message format' },
          timestamp: Date.now(),
        }),
      )
    }
  })

  ws.on('close', () => {
    console.log(`[WS] Client disconnected: ${connectionId}`)

    // Notify others that user left
    if (currentSessionId && currentUserId) {
      const session = sessions.get(currentSessionId)
      if (session) {
        session.removeUser(currentUserId)
        broadcast(currentSessionId, {
          type: 'leave',
          sessionId: currentSessionId,
          userId: currentUserId,
          payload: {},
          timestamp: Date.now(),
        })
      }
    }

    userConnections.delete(connectionId)
  })

  ws.on('error', (error) => {
    console.error(`[WS] Error for ${connectionId}:`, error)
  })
})

function handleWSMessage(ws, message, connectionId, pathSessionId) {
  const { type, sessionId, userId, payload, timestamp } = message

  // Use sessionId from message if provided, otherwise use path sessionId
  const effectiveSessionId = sessionId || pathSessionId

  // Get or create session
  if (!sessions.has(effectiveSessionId)) {
    sessions.set(effectiveSessionId, new Session(effectiveSessionId))
  }

  const session = sessions.get(effectiveSessionId)

  switch (type) {
    case 'join': {
      const user = payload.user
      session.addUser(userId, user)
      userConnections.set(connectionId, { sessionId: effectiveSessionId, userId, ws })

      // Send sync response to the joining user
      ws.send(
        JSON.stringify({
          type: 'sync',
          sessionId: effectiveSessionId,
          userId,
          payload: session.getState(),
          timestamp: Date.now(),
        }),
      )

      // Broadcast join to others
      broadcast(effectiveSessionId, {
        type: 'join',
        sessionId: effectiveSessionId,
        userId,
        payload: { user },
        timestamp: Date.now(),
      })

      console.log(`[${effectiveSessionId}] User joined: ${user.name} (${userId}), session now has ${session.users.size} user(s), ${session.strokes.length} stroke(s)`)
      break
    }

    case 'stroke': {
      const stroke = payload.stroke
      session.addStroke(stroke)
      broadcast(effectiveSessionId, {
        type: 'stroke',
        sessionId: effectiveSessionId,
        userId,
        payload: { stroke },
        timestamp: Date.now(),
      })
      console.log(`[${effectiveSessionId}] Stroke #${session.strokes.length} from ${userId} (tool: ${stroke.toolType})`)
      break
    }

    case 'clear': {
      session.clear()
      broadcast(effectiveSessionId, {
        type: 'clear',
        sessionId: effectiveSessionId,
        userId,
        payload: { clearedBy: userId },
        timestamp: Date.now(),
      })
      console.log(`[${effectiveSessionId}] Canvas cleared by ${userId}`)
      break
    }

    case 'undo': {
      if (session.strokes.length > 0) {
        session.strokes.pop()
        broadcast(effectiveSessionId, {
          type: 'undo',
          sessionId: effectiveSessionId,
          userId,
          payload: {},
          timestamp: Date.now(),
        })
        console.log(`[${effectiveSessionId}] Undo by ${userId}, strokes remaining: ${session.strokes.length}`)
      }
      break
    }

    case 'ping': {
      ws.send(
        JSON.stringify({
          type: 'pong',
          sessionId: effectiveSessionId,
          userId,
          payload: {},
          timestamp: Date.now(),
        }),
      )
      break
    }

    case 'sync': {
      ws.send(
        JSON.stringify({
          type: 'sync',
          sessionId: effectiveSessionId,
          userId,
          payload: session.getState(),
          timestamp: Date.now(),
        }),
      )
      break
    }

    case 'toolbar_event': {
      const { action } = payload
      console.log(`[${effectiveSessionId}] Toolbar ${action} by ${userId}`)
      broadcast(effectiveSessionId, {
        type: 'toolbar_event',
        sessionId: effectiveSessionId,
        userId,
        payload: { action },
        timestamp: Date.now(),
      })
      break
    }

    default:
      console.log(`[${effectiveSessionId}] Unknown message type: ${type}`)
  }
}

function broadcast(sessionId, message) {
  const messageStr = JSON.stringify(message)

  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      // OPEN
      const userConn = Array.from(userConnections.values()).find(
        (conn) => conn.ws === client,
      )

      if (userConn && userConn.sessionId === sessionId) {
        client.send(messageStr)
      }
    }
  })
}

// Stats endpoint
app.get('/api/stats', (req, res) => {
  const activeSessions = Array.from(sessions.entries()).map(([id, session]) => ({
    id,
    userCount: session.users.size,
    strokeCount: session.strokes.length,
    createdAt: session.createdAt,
    ageSeconds: Math.round((Date.now() - session.createdAt) / 1000),
  }))

  res.json({
    activeSessions,
    totalSessions: sessions.size,
    activeConnections: userConnections.size,
    wsClients: wss.clients.size,
  })
})

const PORT = process.env.PORT || 8080
server.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════════════╗
║   Meet Annotation Mock Server                                  ║
║   HTTP API:  http://localhost:${PORT}                             ║
║   WebSocket: ws://localhost:${PORT}/ws/{sessionId}                ║
║                                                                ║
║   REST API Endpoints:                                          ║
║   - GET  /api/health          Health check                     ║
║   - GET  /api/stats           Server statistics                ║
║   - POST /api/sessions        Create session                   ║
║   - GET  /api/sessions/:id    Get session state                ║
║   - POST /api/sessions/:id/clear  Clear annotations            ║
║   - DEL  /api/sessions/:id    Delete session                   ║
║                                                                ║
║   WebSocket Paths:                                             ║
║   - /ws/{sessionId}           Connect to session               ║
║                                                                ║
║   WebSocket Events:                                            ║
║   - join, stroke, clear, undo, sync, ping, pong               ║
╚════════════════════════════════════════════════════════════════╝
  `)
})
