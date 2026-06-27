#!/bin/bash

# Helper script to launch Chrome with multiple profiles for testing
# Usage: ./test-with-profiles.sh

set -e

PROFILE_1="${1:-Profile 1}"
PROFILE_2="${2:-Profile 2}"

echo "╔════════════════════════════════════════════════════════════════╗"
echo "║   Chrome Multi-Profile Launcher for Extension Testing          ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""
echo "📝 Profiles to launch:"
echo "   Profile 1: $PROFILE_1"
echo "   Profile 2: $PROFILE_2"
echo ""

# Detect OS
if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    echo "🍎 macOS detected"
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    # Linux
    CHROME_PATH="google-chrome"
    echo "🐧 Linux detected"
elif [[ "$OSTYPE" == "msys" ]]; then
    # Windows
    CHROME_PATH="C:/Program Files (x86)/Google/Chrome/Application/chrome.exe"
    echo "🪟 Windows detected"
else
    echo "❌ Unsupported OS: $OSTYPE"
    exit 1
fi

# Check if Chrome is installed
if ! command -v "$CHROME_PATH" &> /dev/null; then
    echo "❌ Chrome not found at: $CHROME_PATH"
    exit 1
fi

echo "✅ Chrome found"
echo ""

# Launch profiles
echo "🚀 Launching Profile 1..."
"$CHROME_PATH" --profile-directory="$PROFILE_1" "chrome://extensions" &
PROFILE_1_PID=$!

sleep 2

echo "🚀 Launching Profile 2..."
"$CHROME_PATH" --profile-directory="$PROFILE_2" "chrome://extensions" &
PROFILE_2_PID=$!

sleep 2

echo ""
echo "✅ Both Chrome profiles launched!"
echo ""
echo "📋 Next steps:"
echo "   1. In each profile's Extensions page:"
echo "      • Enable 'Developer mode' (top right)"
echo "      • Click 'Load unpacked'"
echo "      • Select the 'dist/' folder from this project"
echo ""
echo "   2. Open a Google Meet URL in both browsers:"
echo "      • https://meet.google.com/abc-defg-hij"
echo "      • Make sure you're logged in with different accounts"
echo ""
echo "   3. Click the extension icon in each browser"
echo ""
echo "   4. Start drawing!"
echo ""
echo "📊 Monitor server stats:"
echo "   curl http://localhost:8080/api/stats"
echo ""
echo "Ctrl+C to close this script (browsers will stay open)"

wait
