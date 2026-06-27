# Testing the Extension with Two Chrome Profiles

This guide walks you through testing the Meet Annotation Extension with two separate Chrome profiles using the local mock server.

## Prerequisites

- Node.js 16+ installed
- Chrome browser with 2+ profiles
- The extension built and ready to load

## Step 1: Install Mock Server Dependencies

```bash
cd mock-server
npm install
```

## Step 2: Start the Mock Server

```bash
# Development mode (with auto-reload)
npm run dev

# Or production mode
npm start
```

The server will start on `ws://localhost:8080` (default). You should see:

```
╔════════════════════════════════════════════════════════════════╗
║   Meet Annotation Mock Server                                  ║
║   HTTP API:  http://localhost:8080                             ║
║   WebSocket: ws://localhost:8080/ws/{sessionId}                ║
...
```

## Step 3: Build the Extension

In the main directory:

```bash
npm run build
```

This creates the compiled extension in the `dist/` folder.

## Step 4: Load Extension in First Chrome Profile

1. **Open Chrome with Profile 1:**
   ```bash
   # macOS
   /Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome --profile-directory="Profile 1"
   
   # Linux
   google-chrome --profile-directory="Profile 1"
   
   # Windows
   "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe" --profile-directory="Profile 1"
   ```

2. **Go to chrome://extensions**

3. **Enable "Developer mode"** (top-right toggle)

4. **Click "Load unpacked"**

5. **Navigate to and select** the `dist/` folder

6. **Verify** the extension appears and is enabled

## Step 5: Load Extension in Second Chrome Profile

1. **Open Chrome with Profile 2 in a NEW TERMINAL:**
   ```bash
   # macOS
   /Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome --profile-directory="Profile 2"
   ```

2. **Repeat steps 2-6 from above**

3. **Both profiles should now have the extension loaded**

## Step 6: Test with Google Meet

### For Each Browser Profile:

1. **Open Google Meet** and start/join a meeting
   - Use different Google accounts in each profile
   - Get the Meet URL (e.g., `https://meet.google.com/abc-defg-hij`)

2. **Copy the Meet URL to both browsers**
   - This ensures they're in the same meeting context

3. **Enable the extension**
   - Click the extension icon
   - Click "Start Annotation"

4. **Test Drawing**
   - Draw on the canvas in Profile 1
   - Verify drawing appears in Profile 2
   - Draw in Profile 2
   - Verify drawing appears in Profile 1

5. **Test Features**
   - **Clear**: Clear canvas in one browser, verify it clears in the other
   - **Undo**: Undo in one browser, verify undo affects both
   - **Color/Tool**: Switch colors and tools, verify changes propagate
   - **Participant Names**: Verify different users appear correctly

## Step 7: Monitor Server Activity

In another terminal, watch server statistics:

```bash
watch -n 1 'curl -s http://localhost:8080/api/stats | jq'
```

You should see:
- `totalSessions`: 1 (one Meet session)
- `wsClients`: 2 (two browsers connected)
- Session with 2+ users

## Troubleshooting

### Extension Won't Connect

**Symptom:** Extension shows "Not connected" or connection error

**Solution:**
1. Verify mock server is running: `curl http://localhost:8080/api/health`
2. Check browser console (F12 → Console tab) for connection errors
3. Ensure both profiles access the same Meet URL
4. Try restarting the extension: click the icon and toggle off/on

### Messages Not Syncing

**Symptom:** Drawing in one browser doesn't appear in the other

**Solution:**
1. Check both browsers are connected to the SAME Meet URL
2. Verify server logs show both clients connected
3. Use the REST API to check session state:
   ```bash
   curl http://localhost:8080/api/stats
   ```
4. Try a fresh draw: sometimes a single stroke won't trigger UI update
5. Check browser console for errors

### Server Won't Start

**Symptom:** `Address already in use` error

**Solution:**
```bash
# Change port
PORT=8081 npm run dev

# Then update extension's VITE_WS_URL:
VITE_WS_URL=ws://localhost:8081 npm run build
```

### Mixed WS/HTTP Issues

**Symptom:** Connection works but some messages fail

**Solution:**
- Ensure Chrome allows localhost WebSocket connections
- Check CORS is enabled (it is by default in mock server)
- Verify WebSocket path matches: `/ws/{sessionId}`

## Testing Different Scenarios

### Scenario 1: Real-Time Collaboration

1. Open both browsers side-by-side
2. Have one user draw continuously
3. Watch the other user see strokes appear in real-time
4. Both users draw simultaneously
5. Verify no conflicts or missed strokes

### Scenario 2: Disconnect & Reconnect

1. Start drawing in Profile 1
2. Close Profile 1's tab/browser
3. Verify Profile 2 shows user left
4. Reopen Profile 1
5. Rejoin the Meet
6. Verify Profile 2 shows user rejoined
7. Verify drawing sync works again

### Scenario 3: Session State

1. Draw 5 strokes in Profile 1
2. Open Profile 2
3. Verify Profile 2 immediately sees all 5 strokes (sync works)
4. New profiles should always get full state on join

### Scenario 4: Tool Switching

1. Draw with pen in Profile 1
2. Switch to highlighter in Profile 1
3. Draw with highlighter
4. Switch to eraser in Profile 1
5. Draw with eraser
6. Verify Profile 2 sees all three tool types correctly

## Advanced Testing

### Using the Test Client

Test the WebSocket independently without the extension:

```bash
cd mock-server
npm install ws

# Terminal 1 - Join as Alice
node test-client.js my-meet-id alice "Alice"

# Terminal 2 - Join as Bob  
node test-client.js my-meet-id bob "Bob"

# In Terminal 1, type: draw
# In Terminal 2, you should see the stroke
```

### Using curl for REST API

```bash
# Create session
curl -X POST http://localhost:8080/api/sessions -H "Content-Type: application/json" -d '{"sessionId":"test-123"}'

# Get session state
curl http://localhost:8080/api/sessions/test-123

# Clear annotations
curl -X POST http://localhost:8080/api/sessions/test-123/clear

# Delete session
curl -X DELETE http://localhost:8080/api/sessions/test-123
```

## Debugging Tips

1. **Browser Console** (F12):
   - Watch for errors
   - Check WS connection URL
   - Look for message logs

2. **Server Logs**:
   - Watch terminal where server is running
   - See when users join/leave
   - See when strokes are broadcast

3. **Network Inspector** (F12 → Network):
   - Check WebSocket traffic
   - Verify message payloads
   - Look for latency issues

4. **Server Stats**:
   ```bash
   curl http://localhost:8080/api/stats | jq '.activeSessions[0]'
   ```

## Environment Variables

Set before running to customize:

```bash
# Change WebSocket server port
PORT=8081 npm run dev

# In the extension build (if needed)
VITE_WS_URL=ws://localhost:8081 npm run build
VITE_API_URL=http://localhost:8081/api npm run build
```

## Common Issues & Solutions

| Issue | Cause | Fix |
|-------|-------|-----|
| Connection refused | Server not running | `npm run dev` in mock-server/ |
| CORS error | Wrong origin | Check if localhost:* is allowed |
| Strokes not syncing | Different session IDs | Both must use same Meet URL |
| Memory grows unbounded | Too many strokes | Server auto-prunes (1000/session) |
| Can't load extension | dist/ not built | Run `npm run build` |
| Two profiles interfering | Shared browser data | Use separate `--profile-directory` |

## Next Steps

Once basic testing works:

1. **Performance Testing**: Try with many strokes (stress test)
2. **Error Handling**: Disconnect server, verify reconnect works
3. **Annotation Features**: Test all toolbar options
4. **Edge Cases**: Very fast drawing, rapid tool switching
5. **Production**: Update to real backend server when ready

## Notes

- The mock server uses **in-memory storage** (no database)
- Sessions are **stateless** - can restart server without data loss during testing
- Default port is **8080** (matches extension default)
- Each browser gets its own **user ID** automatically
- Strokes are **broadcast to all connected clients** in the session
- **No authentication** - anyone can connect to any session
