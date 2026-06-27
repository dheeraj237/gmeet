# Mock Server Guide - Testing Google Meet Annotation Extension

A complete guide to testing the Meet Annotation Extension locally with two Chrome profiles using a stateless Node.js mock backend.

## 📖 Table of Contents

1. [What You'll Be Testing](#what-youll-be-testing)
2. [Architecture Overview](#architecture-overview)
3. [Prerequisites](#prerequisites)
4. [Installation & Setup](#installation--setup)
5. [Running the Tests](#running-the-tests)
6. [Verification & Troubleshooting](#verification--troubleshooting)
7. [Advanced Topics](#advanced-topics)

---

## What You'll Be Testing

The extension enables **real-time collaborative drawing annotations** on Google Meet with:

- 🎨 **Drawing tools**: Pen, Highlighter, Eraser
- 🎯 **Colors & widths**: Full customization
- 👥 **Multi-user sync**: Two users see each other's drawings instantly
- ↩️ **Undo/Clear**: Works across all users
- 🔄 **Auto-sync**: New users join and see full drawing history

**Test Setup**: Two Chrome profiles with different Google accounts, same Meet session.

---

## Architecture Overview

```
┌──────────────────────────────────┐    ┌──────────────────────────────────┐
│   Chrome Profile 1               │    │   Chrome Profile 2               │
│   (Google Account A)             │    │   (Google Account B)             │
│   ┌────────────────────────────┐ │    │ ┌────────────────────────────┐ │
│   │  Meet Annotation Extension │ │    │ │  Meet Annotation Extension │ │
│   │  Drawing Canvas            │ │    │ │  Drawing Canvas            │ │
│   └─────────────┬──────────────┘ │    │ └──────────┬─────────────────┘ │
│                 │                 │              │                     │
└─────────────────┼─────────────────┘              │                     │
                  │                                │                     │
                  └────────────────────┬───────────┘                     │
                                       │                                  │
                            ┌──────────┴──────────┐                      │
                            │  WebSocket Channel  │                      │
                            │  ws://localhost:8080│                      │
                            │  /ws/{sessionId}    │                      │
                            └──────────┬──────────┘                      │
                                       │                                  │
                   ┌───────────────────┴────────────────────┐            │
                   │                                         │            │
                   ▼                                         ▼            │
        ┌──────────────────────────────────────────────────────────┐    │
        │         Mock Server (Node.js)                           │    │
        │  ┌────────────────────────────────────────────────────┐ │    │
        │  │ Session Management                                 │ │    │
        │  │ • In-memory session storage                        │ │    │
        │  │ • Stateless (can restart anytime)                 │ │    │
        │  │ • Auto-prunes old strokes (performance)           │ │    │
        │  └────────────────────────────────────────────────────┘ │    │
        │  ┌────────────────────────────────────────────────────┐ │    │
        │  │ WebSocket Server (/ws/{sessionId})                │ │    │
        │  │ • Broadcasts strokes in real-time                 │ │    │
        │  │ • Handles join/leave events                       │ │    │
        │  │ • Syncs full state to new users                   │ │    │
        │  └────────────────────────────────────────────────────┘ │    │
        │  ┌────────────────────────────────────────────────────┐ │    │
        │  │ REST API (/api/*)                                 │ │    │
        │  │ • Session management                              │ │    │
        │  │ • Statistics & monitoring                         │ │    │
        │  └────────────────────────────────────────────────────┘ │    │
        └──────────────────────────────────────────────────────────┘    │
```

---

## Prerequisites

- **Node.js 16+** (check: `node --version`)
- **npm 8+** (check: `npm --version`)
- **Chrome browser** with at least 2 profiles
- **Extension built** (`npm run build` from gmeet root)

Check prerequisites:
```bash
node --version    # Should be v16.0.0 or higher
npm --version     # Should be 8.0.0 or higher
```

---

## Installation & Setup

### Step 1: Install Mock Server Dependencies

```bash
cd /Users/dheeraj/custom/repos/gmeet/mock-server
npm install
```

This installs:
- `express` - HTTP server for REST API
- `ws` - WebSocket library for real-time communication
- `cors` - Cross-origin resource sharing
- `uuid` - Unique session IDs

Expected output:
```
+ cors@2.8.6
+ express@4.22.2
+ uuid@9.0.1
+ ws@8.21.0

Done in 8.2s
```

### Step 2: Build the Extension

From the gmeet root directory:
```bash
npm run build
```

This compiles TypeScript and creates the `dist/` folder that you'll load into Chrome.

Expected output:
```
✓ 1234 modules transformed...
dist/ built in 2.1s
```

---

## Running the Tests

### Terminal 1: Start the Mock Server

```bash
cd /Users/dheeraj/custom/repos/gmeet/mock-server
npm start
```

Or with auto-reload during development:
```bash
npm run dev
```

Expected output:
```
╔════════════════════════════════════════════════════════════════╗
║   Meet Annotation Mock Server                                  ║
║   HTTP API:  http://localhost:8080                             ║
║   WebSocket: ws://localhost:8080/ws/{sessionId}                ║
║                                                                ║
║   REST API Endpoints:                                          ║
║   - GET  /api/health                                           ║
║   - GET  /api/stats                                            ║
│   - POST /api/sessions                                         │
│   ...                                                          │
╚════════════════════════════════════════════════════════════════╝
```

**Keep this terminal open.** The server runs in the foreground.

### Terminal 2: Verify Server is Running

```bash
curl http://localhost:8080/api/health
```

Expected response:
```json
{"status":"ok","timestamp":1234567890000}
```

### Terminal 3: Launch Chrome Profiles

Option A: **Manual** (straightforward)
```bash
# Profile 1
/Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome --profile-directory="Profile 1"

# In a new terminal, Profile 2
/Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome --profile-directory="Profile 2"
```

Option B: **Automated** (use helper script)
```bash
cd /Users/dheeraj/custom/repos/gmeet
./test-with-profiles.sh
# This launches both profiles automatically
```

### Load Extension in Each Profile

In **both Chrome windows**:

1. **Navigate to** `chrome://extensions`
2. **Enable** "Developer mode" (toggle in top right)
3. **Click** "Load unpacked"
4. **Select** the `dist/` folder from your gmeet directory
5. **Verify** the extension appears with a checkmark

Result: You should see "Meet Annotation" extension loaded in both profiles.

### Test with Google Meet

In **both Chrome windows**:

1. **Open Google Meet**: `https://meet.google.com/abc-defg-hij`
   - Use different Google accounts in each profile (important!)
   - You can test with no video/audio enabled

2. **Enable the extension** (click the extension icon)

3. **Start drawing**:
   - Draw in Profile 1 → should appear in Profile 2
   - Draw in Profile 2 → should appear in Profile 1
   - Try different colors and tools

4. **Test features**:
   - **Undo**: Draw 3 strokes, click Undo, verify all clients see it undo
   - **Clear**: Clear canvas in one profile, verify it clears in both
   - **Tool switch**: Switch from Pen to Highlighter, draw, verify tool changes
   - **User labels**: Verify each user's name appears correctly

---

## Verification & Troubleshooting

### Quick Health Check

```bash
# In Terminal 2 or new terminal:
curl http://localhost:8080/api/health
# Response: {"status":"ok",...}

curl http://localhost:8080/api/stats
# Response: Shows active sessions, users, connections
```

### Checklist: Is It Working?

- [ ] Server starts without errors (Terminal 1 shows startup banner)
- [ ] `curl http://localhost:8080/api/health` returns 200
- [ ] Extension loads in both Chrome profiles (no red error icons)
- [ ] Meet page opens in both profiles
- [ ] Drawing in Profile 1 appears in Profile 2 within 1 second
- [ ] Drawing in Profile 2 appears in Profile 1 within 1 second
- [ ] Clear works in both directions
- [ ] Undo works in both directions
- [ ] User names are different in each profile

### Troubleshooting

#### Server Won't Start

**Error**: `Error: listen EADDRINUSE: address already in use :::8080`

**Solution**: Port 8080 is in use. Either:
- Kill the other process: `lsof -i :8080 | grep LISTEN | awk '{print $2}' | xargs kill -9`
- Use a different port: `PORT=8081 npm start`

If using different port, rebuild extension:
```bash
cd ..
VITE_WS_URL=ws://localhost:8081 npm run build
```

#### Extension Won't Connect

**Symptom**: Extension shows "Connecting..." or "Error"

**Debug steps**:
1. **Open browser console** (F12 → Console tab)
2. **Look for errors** related to WebSocket
3. **Check server logs** (Terminal 1) - do you see connection attempts?
4. **Verify Meet URL**: Both browsers on same `https://meet.google.com/...` URL?
5. **Try reloading**: Refresh the Meet page in both browsers
6. **Reload extension**: Click extension icon, toggle off/on

Common errors and fixes:
- `WebSocket is closed before the connection is established` → Server not running
- `Connection refused` → Wrong URL or port number
- `Mixed Content` → Mixing http/ws with https (shouldn't happen locally)

#### Strokes Don't Sync

**Symptom**: Draw in Profile 1, nothing appears in Profile 2

**Debug steps**:
1. **Check both on same Meet URL**: Paste the FULL URL from one to the other
2. **Check server stats**: 
   ```bash
   curl http://localhost:8080/api/stats | jq
   ```
   Should show: `"wsClients": 2` (both browsers connected)
3. **Try the test client** (below) to isolate the issue
4. **Check Firefox**: Sometimes browser-specific issues - try a different browser

#### Memory Growing

**Symptom**: Server uses more and more RAM over time

**Note**: This is normal! Server automatically prunes old strokes (keeps last 1000 per session). If needed:
```bash
# Clear a session
curl -X POST http://localhost:8080/api/sessions/{sessionId}/clear

# Delete a session entirely
curl -X DELETE http://localhost:8080/api/sessions/{sessionId}
```

### Test with WebSocket Client

If you suspect the issue is with the extension, test with a simpler client:

```bash
cd mock-server
npm install ws  # if not already installed

# Terminal A: Join as "Alice"
node test-client.js my-session alice Alice

# Terminal B: Join as "Bob"
node test-client.js my-session bob Bob

# In Terminal A, type: draw
# In Terminal B, you should see the stroke message
```

If this works but extension doesn't, the issue is in the extension's WebSocket integration.

---

## Advanced Topics

### Monitoring Performance

Watch real-time metrics:

```bash
# Watch server stats every second
watch -n 1 'curl -s http://localhost:8080/api/stats | jq'

# Sample output:
# {
#   "activeSessions": [
#     {
#       "id": "abc-defg-hij",
#       "userCount": 2,
#       "strokeCount": 47,
#       "createdAt": 1687345600000,
#       "ageSeconds": 125
#     }
#   ],
#   "totalSessions": 1,
#   "activeConnections": 2,
#   "wsClients": 2
# }
```

Key metrics:
- `userCount`: Should be 2 (one per profile)
- `strokeCount`: Increases as you draw
- `wsClients`: Should be 2 (both browsers connected)
- `ageSeconds`: How long the session has been running

### Stress Testing

Test with many rapid strokes:

```bash
# Simulate rapid drawing in test client
cd mock-server
node test-client.js stress-test user1 "User 1"

# Type: draw draw draw draw draw
# (5 rapid strokes)
```

Monitor memory with:
```bash
# macOS
top -pid $(pgrep -f "node server.js")

# Linux
ps aux | grep node
```

### REST API Examples

Full API reference:

```bash
# Create a named session
curl -X POST http://localhost:8080/api/sessions \
  -H "Content-Type: application/json" \
  -d '{"sessionId": "my-meet-123"}'

# Get session state
curl http://localhost:8080/api/sessions/my-meet-123

# Clear all strokes
curl -X POST http://localhost:8080/api/sessions/my-meet-123/clear

# Delete session
curl -X DELETE http://localhost:8080/api/sessions/my-meet-123

# Get server stats
curl http://localhost:8080/api/stats

# Health check
curl http://localhost:8080/api/health
```

### Using Different Ports

If you need to test multiple versions or parallel testing:

```bash
# Terminal 1: Server on port 8080
npm start

# Terminal 2: Server on port 8081
PORT=8081 npm start

# Build extension for port 8081
VITE_WS_URL=ws://localhost:8081 npm run build
```

This is useful for A/B testing or parallel development.

### Restarting Without Data Loss

One of the mock server's superpowers: restart anytime without worrying about data.

```bash
# Currently running with 50 strokes in session "abc-123"
# Profiles are drawing and syncing perfectly

# Terminal 1: Press Ctrl+C to stop server

# Terminal 2 & 3 (Chrome profiles): Both browsers briefly show "Reconnecting..."
# After 3 seconds, both automatically reconnect

# Terminal 1: npm start  (restart server)
# Profiles immediately reconnect and resync

# ✅ Everything works, no data loss!
```

This is great for development: restart the server to test reconnection logic without losing session state.

---

## Quick Reference Card

```bash
# Start server (Terminal 1)
cd mock-server && npm start

# Launch Chrome profiles (Terminal 2+)
./test-with-profiles.sh

# Monitor metrics (Terminal 3)
watch -n 1 'curl -s http://localhost:8080/api/stats | jq'

# Test WebSocket connection
cd mock-server && node test-client.js session-1 user-1 "Test User"

# Rebuild after code changes
npm run build

# Change port (if 8080 in use)
PORT=8081 npm start
VITE_WS_URL=ws://localhost:8081 npm run build
```

---

## Next Steps

1. ✅ **Follow this guide** (you are here!)
2. 🧪 **Run the tests** above
3. 📝 **Test all scenarios** in [TESTING.md](./TESTING.md)
4. 🔍 **Review server logs** to understand message flow
5. 🚀 **When ready**: Replace mock server with real backend

---

## Support

- **Browser Console**: F12 → Console tab (check for JS errors)
- **Server Logs**: Terminal 1 output (shows all WebSocket events)
- **API Stats**: `curl http://localhost:8080/api/stats`
- **Test Files**: 
  - [TESTING.md](./TESTING.md) - Detailed test procedures
  - [SETUP_MOCK_SERVER.md](./SETUP_MOCK_SERVER.md) - Quick reference
  - [mock-server/README.md](./mock-server/README.md) - API documentation

---

**Happy testing!** 🎉
