#!/usr/bin/env node
/**
 * WebSocket test client for the mock server
 * Usage: node test-client.js [sessionId] [userId] [userName]
 */

import WebSocket from 'ws'

const args = process.argv.slice(2)
const sessionId = args[0] || 'test-session'
const userId = args[1] || `user-${Math.random().toString(36).slice(2, 9)}`
const userName = args[2] || `Test User ${userId.slice(-4)}`

const ws = new WebSocket('ws://localhost:3000')
let connected = false

console.log(`
╔════════════════════════════════════════════════════════════════╗
║   WebSocket Test Client                                        ║
║   Session: ${sessionId.padEnd(48)}║
║   User:    ${userName.padEnd(48)}║
║   ID:      ${userId.padEnd(48)}║
╚════════════════════════════════════════════════════════════════╝

Commands:
  join              - Join the session
  draw              - Draw a test stroke
  clear             - Clear all annotations
  undo              - Undo last stroke
  sync              - Request full state
  ping              - Send ping
  stats             - Show REST API stats
  exit              - Close connection
`)

ws.on('open', () => {
  connected = true
  console.log('✓ Connected to server\n')
})

ws.on('message', (data) => {
  const message = JSON.parse(data)
  console.log(`\n← [${message.type}]`, JSON.stringify(message.payload, null, 2))
  showPrompt()
})

ws.on('error', (error) => {
  console.error('✗ WebSocket error:', error.message)
  process.exit(1)
})

ws.on('close', () => {
  console.log('\n✗ Disconnected')
  process.exit(0)
})

const readline = require('readline')
const rl = readline.createInterface({ input: process.stdin, output: process.stdout })

function showPrompt() {
  rl.question('\n> ', (cmd) => {
    handleCommand(cmd.trim())
  })
}

function handleCommand(cmd) {
  if (!connected) {
    console.log('✗ Not connected')
    showPrompt()
    return
  }

  const sendMessage = (message) => {
    ws.send(JSON.stringify(message))
    console.log(`→ [${message.type}] sent`)
  }

  const timestamp = Date.now()

  switch (cmd.toLowerCase()) {
    case 'join': {
      sendMessage({
        type: 'join',
        sessionId,
        userId,
        payload: {
          user: {
            id: userId,
            name: userName,
            email: `${userId}@test.local`,
          },
        },
        timestamp,
      })
      break
    }

    case 'draw': {
      const x = Math.random() * 500
      const y = Math.random() * 300
      sendMessage({
        type: 'stroke',
        sessionId,
        userId,
        payload: {
          stroke: {
            id: `stroke-${Date.now()}`,
            userId,
            userName,
            points: [
              { x, y },
              { x: x + 10, y: y + 10 },
              { x: x + 20, y: y + 5 },
            ],
            color: '#' + Math.floor(Math.random() * 16777215).toString(16),
            width: Math.floor(Math.random() * 3) + 1,
            timestamp,
            toolType: ['pen', 'highlighter', 'eraser'][Math.floor(Math.random() * 3)],
          },
        },
        timestamp,
      })
      break
    }

    case 'clear': {
      sendMessage({
        type: 'clear',
        sessionId,
        userId,
        payload: { clearedBy: userId },
        timestamp,
      })
      break
    }

    case 'undo': {
      sendMessage({
        type: 'undo',
        sessionId,
        userId,
        payload: {},
        timestamp,
      })
      break
    }

    case 'sync': {
      sendMessage({
        type: 'sync',
        sessionId,
        userId,
        payload: {},
        timestamp,
      })
      break
    }

    case 'ping': {
      sendMessage({
        type: 'ping',
        sessionId,
        userId,
        payload: {},
        timestamp,
      })
      break
    }

    case 'stats': {
      fetch('http://localhost:3000/api/stats')
        .then((r) => r.json())
        .then((data) => {
          console.log('\n📊 Server Stats:')
          console.log(JSON.stringify(data, null, 2))
        })
        .catch((e) => console.error('Error fetching stats:', e.message))
      break
    }

    case 'exit': {
      ws.close()
      break
    }

    default: {
      if (cmd) {
        console.log('Unknown command. Try: join, draw, clear, undo, sync, ping, stats, exit')
      }
    }
  }

  if (cmd.toLowerCase() !== 'exit') {
    showPrompt()
  }
}

showPrompt()
