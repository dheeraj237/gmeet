# Mock Server for Meet Annotation Extension

A stateless Node.js server for testing the Google Meet annotation extension with WebSocket real-time collaboration.

## Setup

```bash
cd mock-server
npm install
```

## Running

**Development (with auto-reload):**
```bash
npm run dev
```

**Production:**
```bash
npm start
```

Server runs on `http://localhost:3000` by default. Set `PORT` env var to change.

## REST API

### Health Check
```bash
curl http://localhost:3000/api/health
```

### Server Statistics
```bash
curl http://localhost:3000/api/stats
```

### Create Session
```bash
curl -X POST http://localhost:3000/api/sessions \
  -H "Content-Type: application/json" \
  -d '{"sessionId": "meet-123"}' # optional sessionId
```

### Get Session State
```bash
curl http://localhost:3000/api/sessions/meet-123
```

### Clear Annotations
```bash
curl -X POST http://localhost:3000/api/sessions/meet-123/clear
```

### Delete Session
```bash
curl -X DELETE http://localhost:3000/api/sessions/meet-123
```

## WebSocket Events

Connect to `ws://localhost:3000` and send JSON messages:

### Join Session
```json
{
  "type": "join",
  "sessionId": "meet-123",
  "userId": "user-1",
  "payload": {
    "user": {
      "id": "user-1",
      "name": "John Doe",
      "email": "john@example.com"
    }
  },
  "timestamp": 1700000000000
}
```

### Draw Stroke
```json
{
  "type": "stroke",
  "sessionId": "meet-123",
  "userId": "user-1",
  "payload": {
    "stroke": {
      "id": "stroke-1",
      "userId": "user-1",
      "userName": "John Doe",
      "points": [{"x": 10, "y": 20}, {"x": 15, "y": 25}],
      "color": "#ff0000",
      "width": 2,
      "timestamp": 1700000000000,
      "toolType": "pen"
    }
  },
  "timestamp": 1700000000000
}
```

### Clear Canvas
```json
{
  "type": "clear",
  "sessionId": "meet-123",
  "userId": "user-1",
  "payload": {},
  "timestamp": 1700000000000
}
```

### Undo Last Stroke
```json
{
  "type": "undo",
  "sessionId": "meet-123",
  "userId": "user-1",
  "payload": {},
  "timestamp": 1700000000000
}
```

### Sync (Request Full State)
```json
{
  "type": "sync",
  "sessionId": "meet-123",
  "userId": "user-1",
  "payload": {},
  "timestamp": 1700000000000
}
```

### Ping
```json
{
  "type": "ping",
  "sessionId": "meet-123",
  "userId": "user-1",
  "payload": {},
  "timestamp": 1700000000000
}
```

## Testing with Two Chrome Profiles

1. **Start the mock server:**
   ```bash
   npm run dev
   ```

2. **Update extension config** to point to `ws://localhost:3000`
   - Find where the WebSocket connection URL is set in the extension
   - Modify it to use the local server

3. **Open Chrome with two profiles:**
   ```bash
   # Profile 1
   /Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome \
     --profile-directory="Profile 1" \
     chrome://extensions

   # Profile 2 (in separate terminal)
   /Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome \
     --profile-directory="Profile 2" \
     chrome://extensions
   ```

4. **Load the extension** in both profiles:
   - Click "Load unpacked"
   - Navigate to the `dist` folder of the extension
   - Repeat for the second profile

5. **Test with Google Meet:**
   - Open a Meet link in both Chrome instances
   - Both users should see the same annotations in real-time
   - Test drawing, clearing, undoing

## Features

- ✅ In-memory session storage (no database needed)
- ✅ Real-time WebSocket communication
- ✅ Multi-user support (same session from different browsers)
- ✅ Automatic state sync on join
- ✅ Broadcast to all connected clients
- ✅ Stateless design (can restart without issues)
- ✅ Memory management (keeps last 1000 strokes per session)
- ✅ CORS enabled for cross-origin requests
- ✅ Detailed logging for debugging

## Architecture

```
┌─────────────────┐       ┌─────────────────┐
│   Chrome 1      │       │   Chrome 2      │
│  (Profile A)    │       │  (Profile B)    │
│  Extension      │       │  Extension      │
└────────┬────────┘       └────────┬────────┘
         │                         │
         └────────────┬────────────┘
                      │
                  WebSocket
                      │
         ┌────────────┴────────────┐
         │   Mock Server (Node)    │
         │  - In-memory sessions   │
         │  - Real-time broadcast  │
         │  - REST + WebSocket     │
         └────────────────────────┘
```

## Monitoring

Check server stats in real-time:
```bash
watch -n 1 'curl -s http://localhost:3000/api/stats | jq'
```

## Troubleshooting

**Extension not connecting:**
- Verify mock server is running: `curl http://localhost:3000/api/health`
- Check the WebSocket URL in the extension code
- Check browser console for connection errors
- Ensure CORS is allowed

**Messages not syncing:**
- Check WebSocket server is accepting connections: `npm run dev` and watch logs
- Verify both browsers are connected to the same `sessionId`
- Use `/api/stats` to see active connections and sessions

**Memory usage growing:**
- Server automatically prunes old strokes (keeps last 1000 per session)
- Delete old sessions via `/api/sessions/:id` DELETE endpoint
