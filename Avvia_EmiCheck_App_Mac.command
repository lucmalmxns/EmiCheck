#!/usr/bin/env bash
DIR="$(cd "$(dirname "$0")" && pwd)"
URL="file://${DIR}/index.html"
if [ -d "/Applications/Google Chrome.app" ]; then
  open -na "Google Chrome" --args --app="$URL" --window-size=1140,860
elif [ -d "/Applications/Microsoft Edge.app" ]; then
  open -na "Microsoft Edge" --args --app="$URL" --window-size=1140,860
else
  open "$DIR/index.html"
fi
