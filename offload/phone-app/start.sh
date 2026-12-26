#!/bin/bash
# Starts Offload for your phone. Run: bash start.sh
cd "$(dirname "$0")" || exit 1
say() { printf '\n%s\n' "$1"; }
[ -f package.json ] || { say "This script has to stay inside the offload-phone folder."; exit 1; }
if ! command -v node >/dev/null; then say "Your Mac needs Node first. Get the LTS version from https://nodejs.org, install it, open a new Terminal window and paste the same line again."; exit 1; fi
if ! node -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit((a===22&&b>=13)||(a===24&&b>=3)||a>=26?0:1)'; then say "Your Node is $(node -v), which does not suit this app. Get the LTS version from https://nodejs.org, open a new Terminal window and paste the same line again."; exit 1; fi
if [ ! -f node_modules/.ready ]; then say "Setting up. Only the first time, a minute or two."; npm install --no-audit --no-fund --loglevel=error && touch node_modules/.ready || { say "Setting up did not finish. Copy what it says above and send it to Claude."; exit 1; }; fi
if ! npx expo whoami >/dev/null 2>&1; then say "Sign in to Expo. Use the same account as in Expo Go on your phone."; npx expo login || { say "You are not signed in yet. Paste the same line to try again."; exit 1; }; fi
say "Ready. Point your iPhone camera at the square code below. Keep this window open while you use the app. Press Control and C to stop."
exec npx expo start "$@"
