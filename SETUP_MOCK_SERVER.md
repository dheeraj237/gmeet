# Mock Server Setup - Quick Reference

Your local Node.js mock server for testing the Meet Annotation Extension is ready!

## 📁 What Was Created

```
gmeet/
├── mock-server/                    # ← NEW: Local test server
│   ├── server.js                   # WebSocket + REST server
│   ├── package.json                # Dependencies (express, ws, cors)
│   ├── test-client.js              # Test client for WS debugging
│   ├── quick-start.sh              # One-command launcher
│   ├── README.md                   # Full documentation
│   ├── node_modules/               # Installed deps
│   └── .gitignore
├── TESTING.md                      # ← NEW: Two-profile testing guide
└── SETUP_MOCK_SERVER.md            # ← You are here
```

## ⚡ Quick Start (5 minutes)

### 1. Start the Server
```bash
cd mock-server
npm start
# Or with auto-reload: npm run dev
```

Expected output:
```
╔════════════════════════════════════════════════════════════════╗
║   Meet Annotation Mock Server                                  ║
║   HTTP API:  http://localhost:8080                             ║
║   WebSocket: ws://localhost:8080/ws/{sessionId}                ║
```

### 2. Build Extension
```bash
cd ..  # back to gmeet root
npm run build
```

### 3. Load in Chrome Profile 1
```bash
# Open Chrome with Profile 1
/Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome --profile-directory="Profile 1"

# Then:
# 1. Visit chrome://extensions
# 2. Enable "Developer mode" (top right)
# 3. Click "Load unpacked"
# 4. Select the `dist/` folder
```

### 4. Load in Chrome Profile 2
```bash
# NEW TERMINAL: Open Chrome with Profile 2
/Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome --profile-directory="Profile 2"

# Repeat the same steps as Profile 1
```

### 5. Test with Google Meet
- Open same Meet URL in both browsers (`https://meet.google.com/abc-defg-hij`)
- Click the extension icon in both browsers
- Start drawing in one browser
- Watch it appear in the other in real-time ✨

## 🏗️ Architecture

```
Browser Profile 1             Browser Profile 2
    (User: Account A)              (User: Account B)
         │                               │
         └───────────┬───────────────────┘
                     │
              WebSocket Connection
           ws://localhost:8080/ws/{sessionId}
                     │
         ┌───────────┴────────────┐
         │   Mock Server Node     │
         │  - In-memory sessions  │
         │  - Real-time broadcast │
         │  - Stateless (restart- │
         │    safe)               │
         └───────────────────────┘
```

## 🔌 What the Mock Server Does

| Feature | Details |
|---------|---------|
| **WebSocket Server** | Handles real-time drawing sync between users |
| **Session Management** | Groups users by Google Meet session ID |
| **Broadcasting** | Sends strokes/events to all users in session |
| **In-Memory Storage** | No database; auto-prunes old strokes |
| **REST API** | Endpoints for session management & monitoring |
| **Stateless Design** | Restart anytime without data loss |

## 📊 Monitoring

Watch the server in real-time:
```bash
# Terminal 1: Run the server
npm start

# Terminal 2: Watch stats
watch -n 1 'curl -s http://localhost:8080/api/stats | jq'
```

Output example:
```json
{
  "activeSessions": [
    {
      "id": "abc-defg-hij",
      "userCount": 2,
      "strokeCount": 47,
      "ageSeconds": 305
    }
  ],
  "totalSessions": 1,
  "activeConnections": 2,
  "wsClients": 2
}
```

## 🧪 Testing Checklist

- [ ] Server starts without errors
- [ ] Extension loads in Profile 1
- [ ] Extension loads in Profile 2
- [ ] Both profiles connect to same Meet
- [ ] Drawing in Profile 1 appears in Profile 2
- [ ] Drawing in Profile 2 appears in Profile 1
- [ ] Clear works across both
- [ ] Undo works across both
- [ ] Tool switching works (pen → highlighter → eraser)
- [ ] Colors sync correctly
- [ ] User names appear correctly for each profile

## 📝 Test Scenarios

### Scenario 1: Real-Time Sync
1. Draw stroke in Profile 1
2. Verify it appears in Profile 2 within ~100ms
3. Draw stroke in Profile 2
4. Verify it appears in Profile 1

### Scenario 2: Full State Sync
1. Draw 10 strokes in Profile 1
2. Open Profile 2 (browser not yet connected)
3. Refresh Profile 2's Meet page
4. Verify Profile 2 immediately sees all 10 strokes

### Scenario 3: Multi-User Tools
1. Profile 1: Draw with Red Pen (width: 3)
2. Profile 2: Verify sees Red Pen stroke
3. Profile 2: Switch to Blue Highlighter (width: 5)
4. Profile 1: Verify sees Blue Highlighter stroke
5. Both: Clear → Verify both cleared

## 🔧 Troubleshooting

| Problem | Solution |
|---------|----------|
| Port 8080 already in use | `PORT=8081 npm start` |
| Extension won't connect | Check console (F12) for errors |
| Strokes not syncing | Verify both profiles use same Meet URL |
| Server crashes | Check error logs and restart |
| Memory usage grows | Server auto-prunes (normal) |

## 📚 Full Documentation

- **TESTING.md** - Complete step-by-step guide with screenshots
- **mock-server/README.md** - Technical details and API reference
- **mock-server/test-client.js** - Interactive WebSocket test tool

## 🚀 Next Steps

1. **Test drawing sync** - Follow the 5-minute quick start above
2. **Test all features** - Go through the testing checklist
3. **Explore edge cases** - Rapid drawing, tool switching, reconnects
4. **Monitor performance** - Use `/api/stats` to check latency
5. **Review logs** - Both browser console and server logs

## 🎯 What's Ready

✅ WebSocket server for real-time collaboration
✅ Session management for multiple users
✅ In-memory storage (no DB needed)
✅ REST API for monitoring
✅ Automatic state sync on join
✅ Broadcasting to all connected clients
✅ Full TypeScript support in extension

## 📦 Extensions to the Extension

The mock server already handles all your extension's message types:
- `join` - User joins session
- `stroke` - Draw a line/shape
- `clear` - Clear all annotations
- `undo` - Undo last stroke
- `sync` - Request full state
- `ping/pong` - Keep-alive

No additional backend work needed for testing!

## 💡 Tips

1. **Side-by-side browsers**: Resize Chrome windows to see both at once
2. **Watch server logs**: Terminal logs show exact timing and events
3. **Use different colors**: Easy to see which user drew what
4. **Rapid test cycles**: Restart extension without restarting server
5. **Test with video**: Actually open a video call in Meet for realism

---

**Ready to test?** Start the mock server and open TESTING.md for detailed instructions!
