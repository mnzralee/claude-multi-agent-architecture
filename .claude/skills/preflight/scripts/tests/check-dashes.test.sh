#!/usr/bin/env sh
# Acceptance test for check-dashes.sh (the em and en dash sweep next to this
# folder). Every case runs in a THROWAWAY git repository; nothing here touches a
# real repository. Each mode is shown going RED on a known-bad input and GREEN
# on a known-good one, because a check nobody has seen refuse anything is not
# yet evidence of anything.
#
#   sh .claude/skills/preflight/scripts/tests/check-dashes.test.sh
#   DASH_TEST_TMP=<dir> sh .../check-dashes.test.sh     keep the throwaway repos
#   DASH_SCRIPTS_DIR=<dir> sh .../check-dashes.test.sh  run the cases against
#                              another copy of check-dashes.sh, for example an
#                              older one, to watch it go RED
#   DASH_TEST_BUDGET_MS=5000 ...                        the 3001-file time budget
#
# Exit: 0 when every case passes, 1 otherwise.
# No literal dash character appears in this file: every one is built with printf.

HERE=$(cd "$(dirname "$0")" && pwd)
S=${DASH_SCRIPTS_DIR:-$(dirname "$HERE")}
BUDGET_MS=${DASH_TEST_BUDGET_MS:-2000}

if [ -n "${DASH_TEST_TMP:-}" ]; then
  mkdir -p "$DASH_TEST_TMP" || exit 1
  BASE=$(mktemp -d "$DASH_TEST_TMP/checks.XXXXXX") || exit 1
else
  BASE=$(mktemp -d) || exit 1
  trap 'rm -rf "$BASE"' EXIT
fi

# Isolate git from the machine's global and system config, and fix identity.
GIT_CONFIG_GLOBAL=/dev/null
GIT_CONFIG_NOSYSTEM=1
GIT_AUTHOR_NAME=test GIT_AUTHOR_EMAIL=test@example.invalid
GIT_COMMITTER_NAME=test GIT_COMMITTER_EMAIL=test@example.invalid
export GIT_CONFIG_GLOBAL GIT_CONFIG_NOSYSTEM GIT_AUTHOR_NAME GIT_AUTHOR_EMAIL GIT_COMMITTER_NAME GIT_COMMITTER_EMAIL

EM=$(printf '\342\200\224')
EN=$(printf '\342\200\223')
passed=0
failed=0

# t <name> <want-exit> <needle or ''> -- <command...>
t() {
  name=$1 want=$2 needle=$3
  shift 4
  out=$("$@" 2>&1)
  got=$?
  if [ "$got" -eq "$want" ] && { [ -z "$needle" ] || printf '%s\n' "$out" | grep -qF -- "$needle"; }; then
    passed=$((passed + 1))
    printf 'PASS  %s  (exit %s)\n' "$name" "$got"
  else
    failed=$((failed + 1))
    printf 'FAIL  %s: wanted exit %s containing [%s], got exit %s. Output:\n' "$name" "$want" "$needle" "$got"
    printf '%s\n' "$out" | sed 's/^/        /'
  fi
}
# tx <name> <want-exit> <needle> <forbidden> -- <command...>: as t, and the
# output must NOT contain <forbidden>.
tx() {
  name=$1 want=$2 needle=$3 forbidden=$4
  shift 5
  out=$("$@" 2>&1)
  got=$?
  if [ "$got" -eq "$want" ] && printf '%s\n' "$out" | grep -qF -- "$needle" \
    && ! printf '%s\n' "$out" | grep -qF -- "$forbidden"; then
    passed=$((passed + 1))
    printf 'PASS  %s  (exit %s)\n' "$name" "$got"
  else
    failed=$((failed + 1))
    printf 'FAIL  %s: wanted exit %s containing [%s] and not [%s], got exit %s. Output:\n' "$name" "$want" "$needle" "$forbidden" "$got"
    printf '%s\n' "$out" | sed 's/^/        /'
  fi
}
# Milliseconds since the epoch. `date +%s%N` is not portable (BSD date prints a
# literal N), so node, which the rest of this skill needs anyway, supplies it.
ms() { node -e 'process.stdout.write(String(Date.now()))'; }
in_repo() { d=$1; shift; (cd "$d" && "$@"); }
newrepo() { d=$(mktemp -d "$BASE/$1.XXXXXX") && git -C "$d" init -q -b main && printf '%s\n' "$d"; }
commit() { git -C "$1" add -A && git -C "$1" commit -q -m "$2"; }

echo "== check-dashes.sh"
R=$(newrepo dash-clean)
mkdir -p "$R/docs"
printf 'plain text\n' > "$R/docs/a b.md"
git -C "$R" add -A
t 'dashes GREEN: clean staged file with a space in its path' 0 'PASS: 1 of 1 staged' -- in_repo "$R" sh "$S/check-dashes.sh" --staged

R=$(newrepo dash-unchanged-line)
printf 'first %s line\nsecond\n' "$EN" > "$R/old.md"
commit "$R" init
printf 'first %s line\nsecond, edited\n' "$EN" > "$R/old.md"
git -C "$R" add old.md
t 'dashes RED: en dash on an UNCHANGED line of a staged file' 1 'old.md:1:' -- in_repo "$R" sh "$S/check-dashes.sh" --staged
t 'dashes RED: same, under LANG=C (a grep -P sweep goes blind here)' 1 'old.md:1:' -- env LANG=C LC_ALL=C sh -c "cd '$R' && sh '$S/check-dashes.sh' --staged"

R=$(newrepo dash-nonascii)
name=$(printf 'caf\303\251 note.md')
printf 'a %s b\n' "$EM" > "$R/$name"
git -C "$R" add -A
t 'dashes RED: em dash in a non-ASCII path with a space' 1 "$name:1:" -- in_repo "$R" sh "$S/check-dashes.sh" --staged

R=$(newrepo dash-excluded)
mkdir -p "$R/node_modules"
printf 'a %s b\n' "$EM" > "$R/node_modules/x.md"
git -C "$R" add -A
t 'dashes GREEN: top-level node_modules/ is excluded' 0 'PASS: 0 of 1 staged' -- in_repo "$R" sh "$S/check-dashes.sh" --staged

R=$(newrepo dash-outside-filter)
printf 'a,%s,b\n' "$EM" > "$R/table.csv"
git -C "$R" add -A
t 'dashes GREEN: an extension outside the filter' 0 'PASS: 0 of 1 staged' -- in_repo "$R" sh "$S/check-dashes.sh" --staged

# The filter admits .mjs, .cjs, .txt, .sh and .py beside the usual source and
# document extensions: checkers, data lists and gate scripts are committed in
# those forms, and a narrower filter passes a dash in any of them.
for ext in mjs cjs txt sh py; do
  R=$(newrepo "dash-$ext")
  case "$ext" in sh|py) d=$EN ;; *) d=$EM ;; esac
  printf 'a %s b\n' "$d" > "$R/note.$ext"
  git -C "$R" add -A
  t "dashes RED: a dashed .$ext file" 1 "note.$ext:1:" -- in_repo "$R" sh "$S/check-dashes.sh" --staged
done

R=$(newrepo dash-new-ext-clean)
for ext in mjs cjs txt sh py; do printf 'clean\n' > "$R/clean.$ext"; done
git -C "$R" add -A
t 'dashes GREEN: clean files of the five new extensions' 0 'PASS: 5 of 5 staged' -- in_repo "$R" sh "$S/check-dashes.sh" --staged

R=$(newrepo dash-range-mjs)
printf 'clean\n' > "$R/a.md"
commit "$R" A
A=$(git -C "$R" rev-parse HEAD)
printf 'export const s = "%s";\n' "$EM" > "$R/tool.mjs"
commit "$R" B
t 'range RED: a dashed .mjs at <sha>' 1 'tool.mjs:1:' -- in_repo "$R" sh "$S/check-dashes.sh" --range "$A" HEAD

printf 's = "%s"\n' "$EN" > "$BASE/named-dash.py"
t 'files RED: a named .py file with a dash' 1 'named-dash.py:1:' -- sh "$S/check-dashes.sh" "$BASE/named-dash.py"

R=$(newrepo dash-nested-nm)
mkdir -p "$R/pkg/node_modules"
printf 'a %s b\n' "$EM" > "$R/pkg/node_modules/y.md"
git -C "$R" add -A
t 'dashes RED: nested node_modules is NOT excluded, only the top-level one' 1 'pkg/node_modules/y.md:1:' -- in_repo "$R" sh "$S/check-dashes.sh" --staged

R=$(newrepo dash-index-vs-tree)
printf 'clean\n' > "$R/x.md"
git -C "$R" add x.md
printf 'dirty %s\n' "$EM" > "$R/x.md"
t 'dashes GREEN: dash only in the WORKING TREE, staged blob clean' 0 'PASS' -- in_repo "$R" sh "$S/check-dashes.sh" --staged
R=$(newrepo dash-tree-vs-index)
printf 'dirty %s\n' "$EM" > "$R/x.md"
git -C "$R" add x.md
printf 'clean\n' > "$R/x.md"
t 'dashes RED: dash in the STAGED blob, working tree cleaned' 1 'x.md:1:' -- in_repo "$R" sh "$S/check-dashes.sh" --staged

R=$(newrepo dash-deletion)
printf 'a %s b\n' "$EM" > "$R/gone.md"
commit "$R" init
git -C "$R" rm -q gone.md
t 'dashes GREEN: a staged DELETION of a dashed file' 0 'PASS: 0 of 0' -- in_repo "$R" sh "$S/check-dashes.sh" --staged

R=$(newrepo dash-range)
printf 'clean\n' > "$R/x.md"
commit "$R" A
A=$(git -C "$R" rev-parse HEAD)
printf 'dash %s\n' "$EM" > "$R/x.md"
commit "$R" B
B=$(git -C "$R" rev-parse HEAD)
printf 'clean again\n' > "$R/x.md"
commit "$R" C
C=$(git -C "$R" rev-parse HEAD)
printf 'later %s\n' "$EM" > "$R/x.md"
t 'range RED: dash present at <sha>' 1 'x.md:1:' -- in_repo "$R" sh "$S/check-dashes.sh" --range "$A" "$B"
t 'range GREEN: dash removed by <sha>, and the dirty tree is ignored' 0 'PASS' -- in_repo "$R" sh "$S/check-dashes.sh" --range "$A" "$C"
t 'range usage: an unknown revision exits 2' 2 'not a commit' -- in_repo "$R" sh "$S/check-dashes.sh" --range "$A" deadbeefdeadbeef

printf 'a %s b\n' "$EM" > "$BASE/named-dash.md"
printf 'clean\n' > "$BASE/named-clean.md"
t 'files RED: named file with a dash' 1 'named-dash.md:1:' -- sh "$S/check-dashes.sh" "$BASE/named-dash.md"
t 'files GREEN: named clean file' 0 'PASS: 1 of 1 named' -- sh "$S/check-dashes.sh" "$BASE/named-clean.md"
t 'files usage: a named file that does not exist exits 2' 2 'MISSING' -- sh "$S/check-dashes.sh" "$BASE/nope.md"
t 'usage: unknown flag exits 2' 2 'unknown flag' -- sh "$S/check-dashes.sh" --bogus
t 'fail open: outside a git repository' 0 'WARNING' -- in_repo "$BASE" sh "$S/check-dashes.sh" --staged

# Binary content is scanned as TEXT (grep -a): the refusal names the line.
R=$(newrepo dash-binary)
printf 'head\000bytes\nsecond %s line\n' "$EM" > "$R/bin.json"
git -C "$R" add -A
t 'dashes RED: blob holding a NUL byte is read as text and names line 2' 1 'bin.json:2:' -- in_repo "$R" sh "$S/check-dashes.sh" --staged

# The one-process batch reader must keep its byte framing across awkward blobs:
# no trailing newline, CRLF, an empty blob, a dash on the unterminated last line.
R=$(newrepo dash-framing)
printf 'first file, no newline at end' > "$R/a1.md"
: > "$R/a2.md"
printf 'crlf line\r\nsecond %s here\r\n' "$EN" > "$R/a3.md"
printf 'x\n\n\nlast %s unterminated' "$EM" > "$R/a4.md"
printf '%s on line one\n' "$EM" > "$R/a5.md"
git -C "$R" add -A
tx 'dashes RED: framing holds (CRLF line 2, unterminated line 4, next file line 1)' 1 'a3.md:2:' 'a1.md:' -- in_repo "$R" sh "$S/check-dashes.sh" --staged
t 'dashes RED: dash on an unterminated LAST line is found at its line number' 1 'a4.md:4:' -- in_repo "$R" sh "$S/check-dashes.sh" --staged
t 'dashes RED: the file after an unterminated one is read from its own line 1' 1 'a5.md:1:' -- in_repo "$R" sh "$S/check-dashes.sh" --staged

# Paths the line-based batch input cannot carry, and edge spacing it must keep.
R=$(newrepo dash-oddpaths)
nlname=$(printf 'new\nline.md')
printf 'a %s b\n' "$EM" > "$R/$nlname"
printf 'a %s b\n' "$EM" > "$R/ lead.md"
printf 'a %s b\n' "$EN" > "$R/trail .md"
printf 'clean\n' > "$R/-dash-first.md"
git -C "$R" add -A
t 'dashes RED: a path containing a NEWLINE is still read (shown with ?)' 1 'new?line.md:1:' -- in_repo "$R" sh "$S/check-dashes.sh" --staged
t 'dashes RED: leading space in a path is kept' 1 '   lead.md:1:' -- in_repo "$R" sh "$S/check-dashes.sh" --staged
t 'dashes RED: trailing space before the extension is kept' 1 'trail .md:1:' -- in_repo "$R" sh "$S/check-dashes.sh" --staged
t 'dashes: denominator counts all four odd paths' 1 '4 of 4 staged' -- in_repo "$R" sh "$S/check-dashes.sh" --staged

R=$(newrepo dash-unborn)
printf 'k: v %s\n' "$EN" > "$R/c.yaml"
git -C "$R" add -A
t 'dashes RED: first commit on an unborn HEAD' 1 'c.yaml:1:' -- in_repo "$R" sh "$S/check-dashes.sh" --staged

# Cost: one git process for the whole index, not one per file. 3001 staged
# files took 22 s with the per-file reader (measured 2026-09-23); the budget is
# 2 s, raised with DASH_TEST_BUDGET_MS on a slow or loaded machine.
R=$(newrepo dash-many)
mkdir -p "$R/d"
i=0
while [ "$i" -lt 3000 ]; do printf 'ok %s\n' "$i" > "$R/d/f$i.md"; i=$((i + 1)); done
printf 'z %s\n' "$EM" > "$R/d/zzzz.md"
git -C "$R" add -A
t0=$(ms)
out=$(cd "$R" && sh "$S/check-dashes.sh" --staged 2>&1)
rc=$?
t1=$(ms)
d=$((t1 - t0))
if [ "$rc" -eq 1 ] && printf '%s\n' "$out" | grep -qF 'd/zzzz.md:1:' \
  && printf '%s\n' "$out" | grep -qF '3001 of 3001 staged' && [ "$d" -lt "$BUDGET_MS" ]; then
  passed=$((passed + 1)); printf 'PASS  dashes RED: 3001 staged files, 1 dashed, found in %s ms (budget %s)\n' "$d" "$BUDGET_MS"
else
  failed=$((failed + 1)); printf 'FAIL  dashes: 3001 staged files took %s ms, exit %s (want exit 1, the hit, 3001 of 3001, under %s ms)\n' "$d" "$rc" "$BUDGET_MS"
  printf '%s\n' "$out" | tail -n 4 | sed 's/^/        /'
fi
git -C "$R" rm -q --cached d/zzzz.md
t 'dashes GREEN: the same 3000 clean files' 0 '3000 of 3000 staged' -- in_repo "$R" sh "$S/check-dashes.sh" --staged

# A desynchronized batch stream must not become a pass. A PATH shim appends
# junk to `git cat-file --batch`; the reader has to notice and re-read per file.
SHIM=$(mktemp -d "$BASE/shim.XXXXXX")
REALGIT=$(command -v git)
printf '#!/bin/sh\nif [ "$1" = cat-file ] && [ "$2" = --batch ]; then "%s" "$@"; printf "junk line\\n"; exit 0; fi\nexec "%s" "$@"\n' "$REALGIT" "$REALGIT" > "$SHIM/git"
chmod +x "$SHIM/git"
R=$(newrepo dash-desync)
printf 'clean\n' > "$R/a.md"
printf 'b %s\n' "$EM" > "$R/b.md"
git -C "$R" add -A
t 'dashes RED: a desynced batch stream falls back per file and still finds b.md:1:' 1 'b.md:1:' -- env PATH="$SHIM:$PATH" sh -c "cd '$R' && sh '$S/check-dashes.sh' --staged"
t 'dashes: the fallback is announced, not silent' 1 'lost its framing' -- env PATH="$SHIM:$PATH" sh -c "cd '$R' && sh '$S/check-dashes.sh' --staged"

R=$(newrepo dash-range-many)
printf 'a\n' > "$R/a.md"
commit "$R" A
A=$(git -C "$R" rev-parse HEAD)
printf 'b %s\n' "$EN" > "$R/b.md"
printf 'no newline' > "$R/c.md"
printf '%s\n' "$EM" > "$R/e.md"
commit "$R" B
t 'range RED: batch reader at <sha>, file after an unterminated one' 1 'e.md:1:' -- in_repo "$R" sh "$S/check-dashes.sh" --range "$A" HEAD

t 'help: --help prints the usage header and exits 0' 0 '--staged' -- sh "$S/check-dashes.sh" --help

echo
printf '%s passed, %s failed\n' "$passed" "$failed"
[ "$failed" -eq 0 ]
