#!/bin/bash

# Quick start script for the mock server

set -e

echo "╔════════════════════════════════════════════════════════════════╗"
echo "║   Meet Annotation Mock Server - Quick Start                   ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
    echo ""
fi

# Check if extension is built
if [ ! -d "../dist" ]; then
    echo "⚠️  Extension not built. Building..."
    cd ..
    npm run build
    cd mock-server
    echo ""
fi

echo "🚀 Starting mock server on port ${PORT:-8080}..."
echo ""
echo "📋 Next steps:"
echo "   1. Open Chrome with different profiles:"
echo "      /Applications/Google\\ Chrome.app/Contents/MacOS/Google\\ Chrome --profile-directory=\"Profile 1\""
echo "      /Applications/Google\\ Chrome.app/Contents/MacOS/Google\\ Chrome --profile-directory=\"Profile 2\""
echo ""
echo "   2. Load the extension in each profile:"
echo "      chrome://extensions → Enable Developer mode → Load unpacked → select 'dist' folder"
echo ""
echo "   3. Open the same Google Meet URL in both browsers"
echo ""
echo "   4. Test drawing and annotation features"
echo ""
echo "📊 Monitor server activity:"
echo "   curl http://localhost:${PORT:-8080}/api/stats"
echo ""

npm start
