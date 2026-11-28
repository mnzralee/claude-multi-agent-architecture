#!/bin/sh
# session-context.sh - SessionStart hook for the claude-mem and napkin skills.
#
# If the project has PROJECT_CONTEXT.md or mistakes.log, print a short notice so
# the session reads them before acting. In a project with neither file it prints
# nothing, so it costs nothing. Fail-open: always exits 0.
#
# Manual test:  CLAUDE_PROJECT_DIR=/path/to/repo sh .claude/hooks/session-context.sh

dir="${CLAUDE_PROJECT_DIR:-$PWD}"

if [ -f "$dir/PROJECT_CONTEXT.md" ]; then
  updated=$(sed -n 's/.*[Ll]ast updated: *\([0-9][0-9-]*\).*/\1/p' "$dir/PROJECT_CONTEXT.md" 2>/dev/null | head -n 1)
  echo "claude-mem: PROJECT_CONTEXT.md is present (last updated ${updated:-unknown}). Read it before proposing changes, and update it before ending a session that changed code or decisions."
fi

if [ -f "$dir/mistakes.log" ]; then
  count=$(grep -c '^M-[0-9]' "$dir/mistakes.log" 2>/dev/null)
  echo "napkin: mistakes.log has ${count:-0} entries. Grep it for the files and libraries you touch before writing code, and log any self-caused error the moment it happens."
fi

exit 0
