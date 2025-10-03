#!/bin/bash

echo "🔧 Installing Google Messages VIP Alert Extension"
echo "=================================================="
echo ""

# Get the absolute path to the project
PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
EXTENSION_DIR="$PROJECT_DIR/chrome-extension"
NATIVE_HOST_DIR="$HOME/Library/Application Support/Google/Chrome/NativeMessagingHosts"

# Create config.json from example if it doesn't exist
if [ ! -f "$PROJECT_DIR/config.json" ]; then
    echo "📝 Creating config.json from example..."
    cp "$PROJECT_DIR/config.example.json" "$PROJECT_DIR/config.json"
    echo "✅ Created config.json"
    echo "   ⚠️  Edit this file to add your VIP contacts!"
    echo ""
else
    echo "✅ config.json already exists (not overwriting)"
    echo ""
fi

# Check for Python 3 (optional - only needed for volume unmuting)
if ! command -v python3 &> /dev/null; then
    echo "⚠️  Python 3 not found"
    echo "   The extension will work WITHOUT Python (alerts will play)"
    echo "   Python is only needed for automatic volume unmuting"
    echo "   Install Python later if you want that feature: brew install python3"
    echo ""
    PYTHON_OK=false
else
    echo "✅ Python 3 found: $(python3 --version)"
    PYTHON_OK=true
    # Make native host executable
    chmod +x "$PROJECT_DIR/native_host.py"
    echo "✅ Made native host executable"
fi

echo ""

# Create native messaging host manifest (only if Python is available)
if [ "$PYTHON_OK" = true ]; then
    MANIFEST_PATH="$NATIVE_HOST_DIR/com.smsmonitor.alert.json"
    
    mkdir -p "$NATIVE_HOST_DIR"
    
    cat > "$MANIFEST_PATH" << EOF
{
  "name": "com.smsmonitor.alert",
  "description": "Native messaging host for VIP SMS alerts",
  "path": "$PROJECT_DIR/native_host.py",
  "type": "stdio",
  "allowed_origins": [
    "chrome-extension://EXTENSION_ID_PLACEHOLDER/"
  ]
}
EOF
    
    echo "✅ Created native messaging host manifest at:"
    echo "   $MANIFEST_PATH"
    echo "   (Update with your extension ID later for volume unmuting)"
    echo ""
fi

# Create simple icon files (just colored squares for now)
# User can replace with custom icons later
echo "📦 Creating placeholder icons..."

# Create a simple colored square as PNG (using ImageMagick if available, otherwise skip)
if command -v convert &> /dev/null; then
    convert -size 48x48 xc:blue "$EXTENSION_DIR/icon48.png" 2>/dev/null
    convert -size 128x128 xc:blue "$EXTENSION_DIR/icon128.png" 2>/dev/null
    echo "✅ Created icon files"
else
    echo "⚠️  ImageMagick not found, creating simple icon placeholders..."
    # Create a minimal PNG file (1x1 transparent pixel)
    echo -n "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==" | base64 -d > "$EXTENSION_DIR/icon48.png"
    cp "$EXTENSION_DIR/icon48.png" "$EXTENSION_DIR/icon128.png"
    echo "✅ Created minimal icon placeholders"
fi

echo ""
echo "=================================================="
echo "📋 NEXT STEPS:"
echo "=================================================="
echo ""
echo "1️⃣  Load the extension in Chrome:"
echo "   - Open Chrome and go to: chrome://extensions/"
echo "   - Enable 'Developer mode' (toggle in top right)"
echo "   - Click 'Load unpacked'"
echo "   - Select this folder: $EXTENSION_DIR"
echo ""
echo "2️⃣  Edit your VIP contacts:"
echo "   - Edit: $PROJECT_DIR/config.json"
echo "   - Add names as they appear in Google Messages"
echo "   - Reload extension after editing"
echo ""
echo "3️⃣  Test it:"
echo "   - Open: https://messages.google.com/web"
echo "   - Send yourself a message from a VIP contact"
echo "   - You should hear a LOUD alert! 🚨"
echo ""

if [ "$PYTHON_OK" = true ]; then
    echo "🔧 OPTIONAL - Enable Volume Unmuting:"
    echo ""
    echo "  To automatically unmute your Mac when VIP messages arrive:"
    echo ""
    echo "  1. Get your Extension ID from chrome://extensions/"
    echo "  2. Edit: $MANIFEST_PATH"
    echo "  3. Replace 'EXTENSION_ID_PLACEHOLDER' with your ID"
    echo "  4. Completely restart Chrome (Cmd+Q)"
    echo ""
fi

echo "📝 Troubleshooting:"
echo "   - Extension console: chrome://extensions/ → Inspect views: service worker"
echo "   - Content script console: Open DevTools (F12) on Google Messages page"
echo "   - See README.md for more help"
echo ""
echo "=================================================="

