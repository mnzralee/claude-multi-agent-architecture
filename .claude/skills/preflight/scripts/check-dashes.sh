#!/usr/bin/env sh
# Em dash (U+2014) and en dash (U+2013) sweep, callable at COMMIT time, at PUSH
# time, and from any repository by path.
#
#   sh check-dashes.sh --staged              staged added/modified files, STAGED blob
#   sh check-dashes.sh --range <base> <sha>  files changed base..sha, blob AT <sha>
#   sh check-dashes.sh <file> [<file> ...]   named files, as they are on disk
#
# Exit: 0 clean, 1 dash found, 2 usage error (unknown flag, bad revision, a named
# file that does not exist). An INTERNAL error (git missing, not a repository, a
# failed git or xargs call) prints a WARNING and exits 0: this runs on every
# commit in every session, so a bug here must never wedge a commit.
#
# WHY IT EXISTS. A pre-push dash gate sweeps the push delta, but it fires late
# and often in the wrong terminal: a dash written in one sitting surfaces at
# whoever pushes next. This is the same test moved to where the text is written,
# for a pre-commit hook, a pre-push hook, or by hand. Self-test:
# sh tests/check-dashes.test.sh (next to this file).
#
# PATH FILTER. Deleted paths and a TOP-LEVEL node_modules/ are excluded. The
# extension match is case-sensitive and anchored at the end:
# .ts .tsx .js .jsx .md .mdx .json .yaml .yml .sol .go, plus .mjs .cjs .txt .sh
# and .py, the forms in which checkers, data lists and gate scripts are
# committed. [CUSTOMIZE: the extension list, in the DASH_FILTER below, and the
# `grep -zE` filter of your pre-push dash gate, if you keep one.]
#
# THE MATCHER. A `grep -P "[\x{2014}\x{2013}]"` sweep is an ERROR under a C or
# POSIX locale ("character code point value in \x{} or \o{} is too large",
# exit 2), and a hook that discards that error silently passes everything under
# LANG=C. Measured 2026-09-23. This script matches the two characters' UTF-8
# byte sequences (E2 80 94, E2 80 93) as fixed strings under LC_ALL=C, which
# finds the same characters in every locale. Binary content is scanned as TEXT
# (grep -a, and the awk reader below), so a file that holds a NUL byte still
# reports the line that carries the dash rather than "Binary file matches".
#
# ONE git PROCESS, NOT ONE PER FILE. In --staged and --range modes every blob is
# streamed through a single `git cat-file --batch`, and one awk reads that stream
# by byte count (`<oid> <type> <size>`, then exactly <size> bytes, then a LF), so
# the cost no longer grows by a process spawn per staged file. Measured
# 2026-09-23: the per-file form took 22 s for 3001 staged files. The awk reader
# checks its own framing, and if the stream ever desynchronizes it falls back to
# the per-file reader rather than trusting a count it cannot vouch for.
# A path containing a NEWLINE cannot be named on cat-file's line-based input, so
# those (rare) paths take the per-file reader too.
#
# NUL-SAFE THROUGHOUT. Paths with spaces or non-ASCII names come from git with
# -z (which also stops git QUOTING non-ASCII names) and reach the filter through
# `xargs -0`. This file runs under dash, which has no `read -d ''`, so xargs is
# the carrier. It reads the git OBJECT, never the working tree, in --staged and
# --range modes: judging the tree you keep while claiming to judge the commit you
# ship is the defect this script exists to remove.

LC_ALL=C
export LC_ALL

me='check-dashes'

warn_open() {
  printf '[%s] WARNING, could not look (%s). Not blocking.\n' "$me" "$1" >&2
  exit 0
}

usage() {
  printf '[%s] usage error: %s\n' "$me" "$1" >&2
  printf '  sh check-dashes.sh --staged | --range <base> <sha> | <file> [...]\n' >&2
  exit 2
}

DASH_EM=$(printf '\342\200\224')
DASH_EN=$(printf '\342\200\223')
export DASH_EM DASH_EN

# The filter. Receives paths as arguments (from xargs, or from "$@"), keeps the
# ones in scope (the push gate's filter plus five extensions), writes one byte per KEPT
# path to fd 3 so the summary can state its denominator, prints each kept
# newline-free path on stdout, and appends each kept path that contains a
# newline, NUL-terminated, to $DASH_ODD.
DASH_FILTER='
nl="
"
for f do
  # Only a TOP-LEVEL node_modules/ is excluded. [CUSTOMIZE: add a vendored folder whose
  # prose is not yours to restyle, for example `node_modules/*|vendor/*`.]
  case "$f" in node_modules/*) continue ;; esac
  case "$f" in
    *.ts|*.tsx|*.js|*.jsx|*.md|*.mdx|*.json|*.yaml|*.yml|*.sol|*.go) ;;
    *.mjs|*.cjs|*.txt|*.sh|*.py) ;;
    *) continue ;;
  esac
  printf x >&3
  case "$f" in
    *"$nl"*) printf "%s\0" "$f" >> "$DASH_ODD" ;;
    *) printf "%s\n" "$f" ;;
  esac
done
exit 0
'
export DASH_FILTER

# The per-file reader, for newline paths, for files mode, and as the fallback.
# Prints `  path:line:text` per hit; always exits 0, the caller decides.
DASH_SCAN1='
nl="
"
for f do
  case "$f" in
    *"$nl"*) shown=$(printf "%s" "$f" | tr "\n" "?") ;;
    *) shown=$f ;;
  esac
  case "$DASH_MODE" in
    staged) git cat-file blob ":0:$f" ;;
    range)  git cat-file blob "$DASH_REV:$f" ;;
    files)  cat -- "$f" ;;
  esac 2>/dev/null \
    | grep -a -n -F -e "$DASH_EM" -e "$DASH_EN" 2>/dev/null \
    | cut -c1-200 \
    | while IFS= read -r hit; do printf "  %s:%s\n" "$shown" "$hit"; done
done
exit 0
'
export DASH_SCAN1

# The batch reader. stdin is `git cat-file --batch` output for the object names
# in $DASH_OBJS, one per line, whose paths are the matching lines of $DASH_NAMES.
# Prints `  path:line:text` per hit and `UNREADABLE path` for a name git could
# not resolve. Exits 3 if the stream's framing ever disagrees with the sizes git
# announced, so the caller can fall back instead of trusting a desynced count.
DASH_BATCH='
BEGIN { em = ENVIRON["DASH_EM"]; en = ENVIRON["DASH_EN"]; names = ENVIRON["DASH_NAMES"]; state = 0; bad = 0 }
state == 0 {
  if ((getline path < names) <= 0) { bad = 1; exit 3 }
  if ($0 ~ /^[0-9a-f]+ [a-z]+ [0-9]+$/) {
    split($0, h, " ")
    left = h[3] + 0; blob = (h[2] == "blob"); lineno = 0
    state = (left == 0) ? 2 : 1
  } else {
    print "UNREADABLE " path
  }
  next
}
state == 1 {
  lineno++
  if (blob && (index($0, em) > 0 || index($0, en) > 0)) print "  " path ":" substr(lineno ":" $0, 1, 200)
  left -= length($0) + 1
  if (left == 0) state = 2
  else if (left == -1) state = 0
  else if (left < -1) { bad = 1; exit 3 }
  next
}
state == 2 {
  if ($0 != "") { bad = 1; exit 3 }
  state = 0
  next
}
END {
  if (bad) exit 3
  if (state != 0) exit 3
  if ((getline extra < names) > 0) exit 3
}
'

mode=''
case "${1:-}" in
  --staged)
    [ "$#" -eq 1 ] || usage '--staged takes no further arguments'
    mode=staged
    ;;
  --range)
    [ "$#" -eq 3 ] || usage '--range needs exactly <base> <sha>'
    mode=range
    ;;
  --help|-h)
    sed -n '2,12p' "$0" 2>/dev/null
    exit 0
    ;;
  -*)
    usage "unknown flag: $1"
    ;;
  '')
    usage 'nothing to check'
    ;;
  *)
    mode=files
    ;;
esac
DASH_MODE=$mode
export DASH_MODE

command -v git >/dev/null 2>&1 || warn_open 'git not found'
command -v xargs >/dev/null 2>&1 || warn_open 'xargs not found'
command -v awk >/dev/null 2>&1 || warn_open 'awk not found'

tmpdir=$(mktemp -d 2>/dev/null) || warn_open 'mktemp failed'
trap 'rm -rf "$tmpdir"' EXIT
trap 'exit 130' HUP INT TERM
list="$tmpdir/list"
hits="$tmpdir/hits"
seen="$tmpdir/seen"
DASH_NAMES="$tmpdir/names"
DASH_OBJS="$tmpdir/objs"
DASH_ODD="$tmpdir/odd"
export DASH_NAMES DASH_ODD
: > "$seen" && : > "$DASH_ODD" && : > "$hits" || warn_open 'cannot write a temp file'

if [ "$mode" = files ]; then
  missing=0
  for f do
    if [ ! -f "$f" ]; then
      printf '[%s] MISSING: %s (a named file that does not exist is not a pass)\n' "$me" "$f" >&2
      missing=1
    fi
  done
  [ "$missing" -eq 0 ] || exit 2
  changed=$#
  sh -c "$DASH_FILTER" "$me" "$@" > "$DASH_NAMES" 3>>"$seen" || warn_open 'filter failed'
  # Named files are few; the per-file reader handles every one of them.
  tr '\n' '\000' < "$DASH_NAMES" | cat - "$DASH_ODD" \
    | xargs -0 -r sh -c "$DASH_SCAN1" "$me" > "$hits" || warn_open 'scanner failed'
  label='named file(s)'
else
  top=$(git rev-parse --show-toplevel 2>/dev/null) || warn_open 'not inside a git work tree'
  cd "$top" || warn_open "cannot cd to $top"
  if [ "$mode" = staged ]; then
    git diff --cached -z --name-only --diff-filter=d > "$list" 2>/dev/null \
      || warn_open 'git diff --cached failed'
    prefix=':0:'
    label='staged file(s)'
  else
    base=$2
    rev=$3
    git rev-parse -q --verify "$base^{commit}" >/dev/null 2>&1 \
      || usage "base is not a commit here: $base"
    DASH_REV=$(git rev-parse -q --verify "$rev^{commit}" 2>/dev/null) \
      || usage "sha is not a commit here: $rev"
    export DASH_REV
    git diff -z --name-only --diff-filter=d "$base" "$DASH_REV" > "$list" 2>/dev/null \
      || warn_open "git diff $base $rev failed"
    prefix="$DASH_REV:"
    label="file(s) changed in $base..$rev"
  fi
  changed=$(tr -cd '\000' < "$list" | wc -c | tr -d ' ')
  xargs -0 -r sh -c "$DASH_FILTER" "$me" < "$list" > "$DASH_NAMES" 3>>"$seen" \
    || warn_open 'xargs or the path filter failed'
  if [ -s "$DASH_NAMES" ]; then
    # $prefix is ':0:' or a full hex object id, so it is safe inside sed.
    sed "s/^/$prefix/" "$DASH_NAMES" > "$DASH_OBJS" || warn_open 'cannot build the object list'
    git cat-file --batch < "$DASH_OBJS" 2>/dev/null | awk "$DASH_BATCH" > "$tmpdir/batch"
    brc=$?
    if [ "$brc" -eq 0 ]; then
      grep -v '^UNREADABLE ' "$tmpdir/batch" > "$hits"
      unreadable=$(grep -c '^UNREADABLE ' "$tmpdir/batch")
      if [ "$unreadable" -gt 0 ]; then
        printf '[%s] WARNING: %s object(s) could not be read, so they were not checked:\n' "$me" "$unreadable" >&2
        sed -n 's/^UNREADABLE /  /p' "$tmpdir/batch" >&2
      fi
    else
      printf '[%s] WARNING: the batch reader lost its framing (exit %s); re-reading file by file.\n' "$me" "$brc" >&2
      tr '\n' '\000' < "$DASH_NAMES" | xargs -0 -r sh -c "$DASH_SCAN1" "$me" > "$hits" \
        || warn_open 'the per-file fallback failed'
    fi
  fi
  if [ -s "$DASH_ODD" ]; then
    xargs -0 -r sh -c "$DASH_SCAN1" "$me" < "$DASH_ODD" >> "$hits" \
      || warn_open 'the per-file reader failed on a newline path'
  fi
fi

examined=$(wc -c < "$seen" | tr -d ' ')
nhits=$(wc -l < "$hits" | tr -d ' ')

if [ "$nhits" -eq 0 ]; then
  printf '[%s] PASS: %s of %s %s examined, no em or en dash.\n' \
    "$me" "$examined" "$changed" "$label"
  exit 0
fi

printf '[%s] FAIL: em or en dash in %s line(s); %s of %s %s examined:\n' \
  "$me" "$nhits" "$examined" "$changed" "$label"
cat "$hits"
printf '%s\n' \
  "[$me] Replace each with a comma, colon, period or parentheses. These are the" \
  "[$me] characters the pre-push dash gate refuses; catching them here is cheaper."
exit 1
