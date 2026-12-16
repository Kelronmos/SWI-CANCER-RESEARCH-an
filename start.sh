#!/usr/bin/env bash
set -euo pipefail

echo "SWI Cancer Research — development launcher"
command -v node >/dev/null 2>&1 || { echo "ERROR: Node.js is required." >&2; exit 1; }
command -v npm >/dev/null 2>&1 || { echo "ERROR: npm is required." >&2; exit 1; }
node --version
npm --version

if [[ ! -x node_modules/.bin/tsx ]]; then
  echo "Installing project dependencies..."
  npm install
fi

echo "Starting the development server..."
npm run dev
