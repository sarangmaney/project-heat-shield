#!/bin/bash
# Project Heat Shield — double-click to open the presentation. Works with no internet.
cd "$(dirname "$0")" || exit 1
PORT=8811
if ! /usr/bin/curl -s -o /dev/null "http://127.0.0.1:$PORT/index.html"; then
  /usr/bin/python3 -m http.server "$PORT" --bind 127.0.0.1 >/dev/null 2>&1 &
  SERVER=$!
  sleep 1
fi
open "http://127.0.0.1:$PORT/index.html"
echo "Project Heat Shield is open in your browser. Press F for full screen, H for the controls."
echo "Leave this window open while you present. Close it when you are done."
[ -n "$SERVER" ] && wait "$SERVER"
