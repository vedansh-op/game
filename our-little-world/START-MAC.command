#!/bin/bash
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js 20 or newer is required. Install it from https://nodejs.org/"
  read -p "Press Enter to close..."
  exit 1
fi
if [ ! -d node_modules ]; then
  echo "Installing game dependencies for first launch..."
  npm install || { read -p "Install failed. Press Enter to close..."; exit 1; }
fi
echo "Starting Our Little World. Keep this window open while playing."
npm run dev
