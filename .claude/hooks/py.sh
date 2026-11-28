#!/bin/sh
# py.sh - run a Python hook with whichever interpreter this machine has.
# macOS and most Linux ship only python3; Windows installs often expose only python.
# exec hands the script's exit code straight back, so a guard's exit 2 (block) still blocks.
if command -v python3 >/dev/null 2>&1; then
  exec python3 "$@"
fi
exec python "$@"
