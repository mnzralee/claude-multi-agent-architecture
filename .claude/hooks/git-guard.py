#!/usr/bin/env python3
"""
git-guard: PreToolUse hook for the Bash tool. Opt-in: see docs/HOOKS-OPT-IN.md.

Reads the hook JSON on stdin, parses tool_input.command with shlex
(punctuation_chars) across compound commands (&&, ||, ;, |, newlines,
subshells), `bash -c` / `sh -c` / `eval` strings, $(...) and backtick
substitutions and wrappers (env, sudo, timeout, nice, nohup, command, ...).
Only git's OWN arguments are judged, so text inside a -m message never triggers.

DENY: git commit --amend; git add -A / --all / --no-ignore-removal with no
      pathspec, or with "." as a pathspec; a push refspec whose 7-40 hex source
      does not resolve (git cat-file -e); a backgrounded push whose refspec takes
      its SHA from $(git rev-parse ...), directly or through a variable assigned
      from one in the same command; a commit whose message, -F file or --trailer
      carries a Co-Authored-By trailer naming Claude or Anthropic (the template's
      "no AI attribution" rule; GIT_GUARD_ALLOW_AI_TRAILER=1 turns this one rule off).
ASK:  --no-verify and commit -n; HUSKY=0; core.hooksPath overrides (git -c,
      --config-env, GIT_CONFIG_* env, git config writes); push --force,
      --force-with-lease, -f or a +refspec; and the same sweep hazard as add -A
      in forms not listed under DENY (add -u with no pathspec, add :/, commit -a).

SCOPE: the amend, sweep and hooksPath-write rules protect the SHARED checkout,
so they are skipped when git provably runs in a throwaway directory under a
temp root (/tmp, /var/tmp, /dev/shm, the system temp dir), such as a scratchpad
lab or a detached verification worktree. Temp roots are compared by real path, so
/tmp and its resolved form (/private/tmp on macOS) both count. An unknown directory
(cd "$X" with X not a literal assigned in the same command) is treated as shared.
The other rules apply everywhere. $HOME and ${HOME} resolve like a literal. One
exception to the hooksPath ask: writing exactly `core.hooksPath .husky` in a
private clone strictly under a GIT_GUARD_CLONE_ROOTS directory (colon-separated,
default empty; never the --only-under root) is allowed; any other value, an unset
and the shared checkout still ask, and amend and sweep stay judged.

--only-under=DIR (optional; a user-level settings entry can pass it): a session whose own
cwd is DIR or under it is judged exactly as with no flag, wherever its git runs.
A session rooted anywhere else (another repository on this host) is judged only
for git invocations that reach INTO DIR (git -C DIR, cd DIR); a directory that
cannot be known (cd "$X") does not count as reaching in. Paths are compared by
real path. An empty or relative DIR is ignored, keeping the guard on everywhere.

NESTING: substitutions and shell strings are judged down to MAX_DEPTH levels. A
command nested deeper that still mentions git is ASKED, never silently allowed.

Output follows the documented PreToolUse schema: hookSpecificOutput with
permissionDecision "deny" or "ask" and a permissionDecisionReason. An allowed
command prints nothing and exits 0, so the normal permission flow still applies.
FAIL OPEN: any internal error prints nothing and exits 0.
"""

import json
import os
import re
import shlex
import subprocess
import sys
import tempfile

DENY, ASK = "deny", "ask"
MAX_DEPTH = 6
# Compared by real path: on macOS /tmp resolves to /private/tmp, and a directory is
# judged by its real path, so the literal and the resolved form of each root count.
TEMP_ROOTS = tuple(sorted({form for root in ("/tmp", "/var/tmp", "/dev/shm", tempfile.gettempdir())
                           for form in (os.path.normpath(root), os.path.realpath(root))}))
# Private throwaway clones live under the GIT_GUARD_CLONE_ROOTS directories
# (colon-separated, default none). Only a `core.hooksPath .husky` write is allowed
# there; amend and sweep stay judged as shared.
CLONE_ROOTS = tuple(os.path.realpath(os.path.expanduser(p))
                    for p in os.environ.get("GIT_GUARD_CLONE_ROOTS", "").split(os.pathsep)
                    if os.path.isabs(os.path.expanduser(p)))
ALLOW_AI_TRAILER = os.environ.get("GIT_GUARD_ALLOW_AI_TRAILER", "").strip() == "1"
VAR_REF = re.compile(r"\$\{?([A-Za-z_][A-Za-z0-9_]*)\}?")
SUB_MARK = re.compile(r"\x01(\d+)\x01")
HEREDOC_OP = re.compile(r"<<(-?)[ \t]*(['\"]?)([A-Za-z_][A-Za-z0-9_]*)\2")
GIT_SUBST = re.compile(r"\$\(\s*(git\b[^)]*)|`\s*(git\b[^`]*)")
REVPARSE_WORD = re.compile(r"\brev-parse\b")
# rev-parse forms that print a ref NAME, not an object id: pushing one is an
# ordinary push by branch name, not a SHA pin.
REVPARSE_NAME = re.compile(r"(?:^|\s)--(?:abbrev-ref|symbolic-full-name)\b")
ATTRIBUTION = re.compile(r"(?im)^[ \t]*co-authored-by[ \t]*[:=][^\n]*\b(claude|anthropic)\b")
HEX_SRC = re.compile(r"[0-9a-fA-F]{7,40}")
SHELLS = {"bash", "sh", "dash", "zsh", "ksh"}
KEYWORDS = {"if", "then", "else", "elif", "fi", "do", "done", "while", "until",
            "!", "{", "}", "time", "case", "esac"}
WRAPPER_ARG_OPTS = {
    "sudo": {"-u", "-g", "-C", "-D", "-h", "-p", "-r", "-t", "-U", "-T"},
    "timeout": {"-s", "-k", "--signal", "--kill-after"},
    "nice": {"-n", "--adjustment"},
    "ionice": {"-c", "-n", "-p", "--class", "--classdata"},
    "stdbuf": {"-i", "-o", "-e"},
    "exec": {"-a"},
}
BARE_WRAPPERS = {"nohup", "time", "command", "builtin", "setsid", "exec", "xargs"}

R_AMEND = ("`git commit --amend` is forbidden on this shared checkout: it amends whatever HEAD "
           "is when it runs, which may be a peer session's commit (docs/HOOKS-OPT-IN.md, "
           "git-guard). Commit a follow-up instead.")
R_ADD_ALL = ("`git add {form}` stages every change in the shared tree, including other "
             "sessions' files. Stage the one new path you mean and commit by pathspec: "
             "git commit -m \"...\" <file> (.claude/rules/git-workflow.md, DON'T list).")
R_SWEEP = ("`{form}` stages every tracked change in the shared tree, including other "
           "sessions' edits (.claude/rules/git-workflow.md). Confirm this is intended.")
R_UNRESOLVED = ("push source '{src}' does not resolve to any object in {repo} "
                "(git cat-file -e failed). A push of an invented or mistyped SHA runs the "
                "whole pre-push gate before failing. Resolve it first with git rev-parse.")
R_DEFERRED = ("this push is backgrounded and takes its SHA from $(git rev-parse ...) inside "
              "the deferred command, so the pin is resolved when the command RUNS, not when "
              "you decided: a pin written inside a deferred command is not a pin "
              "(docs/HOOKS-OPT-IN.md, git-guard). Resolve the SHA in the foreground and pass "
              "the literal.")
R_ATTRIBUTION = ("the commit message carries a Co-Authored-By trailer naming Claude or "
                 "Anthropic. CLAUDE.md and .claude/rules/git-workflow.md forbid AI attribution "
                 "in commits, and that project instruction takes precedence over any harness "
                 "reminder to add one. Remove the trailer and commit again (a project that "
                 "wants the trailer sets GIT_GUARD_ALLOW_AI_TRAILER=1).")
R_NO_VERIFY = ("`{form}` skips the repository's git hooks. Allowed only with the owner's "
               "explicit go-ahead.")
R_HUSKY = "HUSKY=0 disables every husky-managed hook for this git command."
R_HOOKSPATH = ("`{form}` overrides core.hooksPath, which disables or replaces the "
               "repository's hooks for every session sharing this checkout.")
R_FORCE = ("`{form}` is a force push; it can rewrite history on a shared branch and needs "
           "explicit permission (.claude/rules/git-workflow.md, Protected Operations).")
R_TOO_DEEP = ("this command nests substitutions or shell strings more than "
              f"{MAX_DEPTH} levels deep, so its git invocations were not judged. Confirm it.")


# ---------------------------------------------------------------- pre-scan

def _skip_single(s, i):
    end = s.find("'", i + 1)
    if end < 0:
        raise ValueError("unterminated single quote")
    return end + 1


def _skip_backtick(s, i):
    j = i + 1
    while j < len(s):
        if s[j] == "\\":
            j += 2
        elif s[j] == "`":
            return j + 1
        else:
            j += 1
    raise ValueError("unterminated backtick")


def _skip_double(s, i):
    j = i + 1
    while j < len(s):
        c = s[j]
        if c == "\\":
            j += 2
        elif s.startswith("$(", j):
            j = _match_subst_end(s, j)
        elif c == "`":
            j = _skip_backtick(s, j)
        elif c == '"':
            return j + 1
        else:
            j += 1
    raise ValueError("unterminated double quote")


def _skip_heredoc_bodies(s, j, pending, bodies):
    """s[j] is the newline that ends a line carrying heredoc operators."""
    j += 1
    for delim, strip_tabs in pending:
        lines = []
        while j <= len(s):
            end = s.find("\n", j)
            end = len(s) if end < 0 else end
            line = s[j:end]
            j = end + 1
            if (line.lstrip("\t") if strip_tabs else line) == delim:
                break
            lines.append(line)
        bodies.append("\n".join(lines))
    return j


def _match_subst_end(s, i):
    """s[i:i+2] == '$('; return the index just past the matching ')'."""
    j, depth, pending = i + 2, 1, []
    while j < len(s):
        c = s[j]
        if c == "\\":
            j += 2
            continue
        if c in "'\"`" or s.startswith("$(", j):
            j = _skip_quoted_or_subst(s, j)
            continue
        if s.startswith("<<<", j):
            j += 3
            continue
        m = HEREDOC_OP.match(s, j) if c == "<" else None
        if m:
            pending.append((m.group(3), m.group(1) == "-"))
            j = m.end()
            continue
        if c == "\n" and pending:
            j, pending = _skip_heredoc_bodies(s, j, pending, []), []
            continue
        depth += (c == "(") - (c == ")")
        j += 1
        if depth == 0:
            return j
    raise ValueError("unterminated $(")


def _skip_quoted_or_subst(s, j):
    if s[j] == "'":
        return _skip_single(s, j)
    if s[j] == '"':
        return _skip_double(s, j)
    if s[j] == "`":
        return _skip_backtick(s, j)
    return _match_subst_end(s, j)


def _mark(subs, inner):
    subs.append(inner)
    return f"\x01{len(subs) - 1}\x01"


def _transform_double(s, i, subs):
    out, j = ['"'], i + 1
    while j < len(s):
        c = s[j]
        if c == "\\":
            out.append("" if s[j + 1:j + 2] == "\n" else s[j:j + 2])
            j += 2
        elif s.startswith("$(", j) or c == "`":
            end = _skip_quoted_or_subst(s, j)
            out.append(_mark(subs, s[j + 2:end - 1] if c == "$" else s[j + 1:end - 1]))
            j = end
        else:
            out.append(c)
            j += 1
            if c == '"':
                return j, "".join(out)
    raise ValueError("unterminated double quote")


def prescan(s):
    """Replace substitutions with markers, drop comments and heredoc bodies."""
    out, subs, bodies, pending, i = [], [], [], [], 0
    while i < len(s):
        c = s[i]
        if c == "\\":
            out.append(" " if s[i + 1:i + 2] == "\n" else s[i:i + 2])
            i += 2
        elif s.startswith("<<<", i):
            out.append("<<<")
            i += 3
        elif c == "'":
            j = _skip_single(s, i)
            out.append(s[i:j])
            i = j
        elif c == '"':
            i, text = _transform_double(s, i, subs)
            out.append(text)
        elif s.startswith("$(", i) or c == "`":
            j = _skip_quoted_or_subst(s, i)
            out.append(_mark(subs, s[i + 2:j - 1] if c == "$" else s[i + 1:j - 1]))
            i = j
        elif c == "#" and (i == 0 or s[i - 1] in " \t\n;&|()"):
            nl = s.find("\n", i)
            i = len(s) if nl < 0 else nl
        elif c == "<" and HEREDOC_OP.match(s, i):
            m = HEREDOC_OP.match(s, i)
            pending.append((m.group(3), m.group(1) == "-"))
            out.append(s[i:m.end()])
            i = m.end()
        elif c == "\n" and pending:
            out.append("\n")
            i, pending = _skip_heredoc_bodies(s, i, pending, bodies), []
        else:
            out.append(c)
            i += 1
    return "".join(out), subs, bodies


# ---------------------------------------------------------------- tokenizing

def tokenize(text):
    lex = shlex.shlex(text, posix=True, punctuation_chars="();<>|&\n")
    lex.whitespace = " \t\r"
    lex.whitespace_split = True
    lex.commenters = ""
    return list(lex)


def _is_operator(tok):
    return bool(tok) and all(ch in "();<>|&\n" for ch in tok)


def segments(tokens):
    """Yield ('open'|'close', paren) or ('cmd', words); redirections are dropped."""
    words, skip_next = [], False
    for tok in tokens:
        if skip_next:
            skip_next = False
            continue
        if not _is_operator(tok):
            words.append(tok)
            continue
        if "<" in tok or ">" in tok:
            if words and words[-1].isdigit():
                words.pop()
            skip_next = True
            continue
        if words:
            yield "cmd", words
            words = []
        for ch in tok:
            if ch in "()":
                yield ("open" if ch == "(" else "close"), ch
    if words:
        yield "cmd", words


# ---------------------------------------------------------------- unwrapping

def _is_assignment(word):
    return re.match(r"^[A-Za-z_][A-Za-z0-9_]*=", word) is not None


def _skip_wrapper_opts(name, words, i):
    arg_opts = WRAPPER_ARG_OPTS.get(name, set())
    while i < len(words) and words[i].startswith("-") and words[i] != "-":
        if words[i] == "--":
            return i + 1
        i += 2 if words[i] in arg_opts else 1
    if name == "timeout" and i < len(words):
        i += 1  # the DURATION operand
    if name == "nice" and i < len(words) and re.match(r"^-\d+$", words[i]):
        i += 1
    return i


def unwrap(words):
    """Return (assignments, argv) with keywords, env and exec wrappers removed."""
    assigns, i = [], 0
    while i < len(words):
        w = words[i]
        name = os.path.basename(w)
        if w in KEYWORDS:
            i += 1
        elif _is_assignment(w):
            assigns.append(w)
            i += 1
        elif name == "env":
            i += 1
            while i < len(words) and (words[i].startswith("-") or _is_assignment(words[i])):
                if _is_assignment(words[i]):
                    assigns.append(words[i])
                i += 2 if words[i] in ("-u", "-C", "-S") else 1
        elif name == "command" and i + 1 < len(words) and words[i + 1] in ("-v", "-V"):
            return assigns, []
        elif name in BARE_WRAPPERS or name in WRAPPER_ARG_OPTS:
            i = _skip_wrapper_opts(name, words, i + 1)
        else:
            return assigns, words[i:]
    return assigns, []


def shell_payload(argv):
    """For `bash -c STRING` and friends, return STRING; else None."""
    if not argv or os.path.basename(argv[0]) not in SHELLS:
        return None
    i, saw_c = 1, False
    while i < len(argv) and argv[i].startswith("-") and len(argv[i]) > 1:
        opt = argv[i]
        if opt == "-o":
            i += 2
            continue
        saw_c = saw_c or (not opt.startswith("--") and "c" in opt[1:])
        i += 1
    return argv[i] if saw_c and i < len(argv) else None


# ---------------------------------------------------------------- git parsing

def parse_opts(args, short_arg="", long_arg=frozenset(), short_attached=""):
    """Yield ('long', name, value), ('short', ch, value) or ('pos', None, word)."""
    i = 0
    while i < len(args):
        tok = args[i]
        i += 1
        if tok == "--":
            for rest in args[i:]:
                yield "pos", None, rest
            return
        if tok.startswith("--"):
            name, eq, val = tok.partition("=")
            if not eq and _takes_arg(name, long_arg) and i < len(args):
                val, i = args[i], i + 1
            yield "long", name, (val if eq or _takes_arg(name, long_arg) else None)
        elif tok.startswith("-") and len(tok) > 1:
            i = yield from _short_cluster(tok, args, i, short_arg, short_attached)
        else:
            yield "pos", None, tok


def _short_cluster(tok, args, i, short_arg, short_attached):
    for k, ch in enumerate(tok[1:], start=1):
        rest = tok[k + 1:]
        if ch in short_attached:
            yield "short", ch, rest
            return i
        if ch in short_arg:
            if rest:
                yield "short", ch, rest
            elif i < len(args):
                yield "short", ch, args[i]
                i += 1
            return i
        yield "short", ch, None
    return i


def _takes_arg(name, long_arg):
    if name in long_arg:
        return True
    hits = [full for full in long_arg if len(name) >= 4 and full.startswith(name)]
    return len(hits) == 1


def _prefix(name, full, minlen):
    return len(name) >= minlen and full.startswith(name)


def split_git(argv, cwd, variables):
    """Return (repo_dir, config_pairs, subcommand, args) for a git argv."""
    i, repo, configs = 1, cwd, []
    with_arg = {"-C", "-c", "--git-dir", "--work-tree", "--namespace",
                "--super-prefix", "--config-env", "--attr-source"}
    while i < len(argv) and argv[i].startswith("-"):
        name, eq, val = argv[i].partition("=")
        if not eq and name in with_arg and i + 1 < len(argv):
            val, i = argv[i + 1], i + 1
        if name == "-C":
            repo = resolve_dir(repo, val, variables)
        elif name in ("-c", "--config-env"):
            configs.append(val)
        i += 1
    sub = argv[i] if i < len(argv) else ""
    return repo, configs, sub, argv[i + 1:]


def resolve_dir(base, target, variables=None):
    """Absolute directory for `cd target` from base, or None when unknowable."""
    if target is None or "\x01" in target or "`" in target:
        return None
    known = dict(variables or {})
    if os.environ.get("HOME"):
        known.setdefault("HOME", os.environ["HOME"])
    if any(name not in known for name in VAR_REF.findall(target)):
        return None
    target = os.path.expanduser(VAR_REF.sub(lambda m: known[m.group(1)], target))
    if "$" in target:
        return None
    if os.path.isabs(target):
        return os.path.normpath(target)
    return None if base is None else os.path.normpath(os.path.join(base, target))


def is_throwaway(directory):
    """True only for a KNOWN directory under a temp root; unknown means shared."""
    if directory is None:
        return False
    real = os.path.realpath(directory)
    return any(real == root or real.startswith(root + os.sep) for root in TEMP_ROOTS)


# ---------------------------------------------------------------- checks

def _under(real, root):
    return real == root or real.startswith(root.rstrip(os.sep) + os.sep)


def is_private_clone(directory, only_under=None):
    """True only for a KNOWN directory strictly under a clone root that is neither the
    --only-under root nor under it; unknown means shared."""
    if directory is None:
        return False
    real = os.path.realpath(directory)
    if only_under and _under(real, only_under):
        return False
    return any(real != root and _under(real, root) for root in CLONE_ROOTS)


class Ctx:
    """Findings plus the per-command facts some checks need."""

    def __init__(self, background, only_under=None, session_cwd=None):
        self.findings = []
        self.background = background
        self.saw_git = False
        self.env_findings = []
        self.only_under = only_under
        self.session_in_scope = only_under is None or (
            session_cwd is not None and _under(os.path.realpath(session_cwd), only_under))

    def add(self, level, reason):
        if (level, reason) not in self.findings:
            self.findings.append((level, reason))

    def in_scope(self, directory):
        """True when --only-under is unset, when the session itself is inside it, or
        when directory (a git invocation's repository) is inside it, by real path."""
        if self.session_in_scope:
            return True
        return directory is not None and _under(os.path.realpath(directory), self.only_under)


def expand(text, subs):
    return SUB_MARK.sub(lambda m: "$(" + subs[int(m.group(1))] + ")", text)


def check_commit(inv, ctx):
    long_arg = {"--message", "--file", "--author", "--date", "--template", "--trailer",
                "--reuse-message", "--reedit-message", "--fixup", "--squash",
                "--cleanup", "--pathspec-from-file"}
    texts, files = [], []
    for kind, name, val in parse_opts(inv["args"], "mFcCt", long_arg, "Su"):
        opt = name if kind == "long" else "-" + str(name)
        if kind == "long" and _prefix(name, "--amend", 4):
            if inv["shared"]:
                ctx.add(DENY, R_AMEND)
        elif (kind == "long" and _prefix(name, "--no-verify", 9)) or opt == "-n":
            ctx.add(ASK, R_NO_VERIFY.format(form="git commit " + opt))
        elif opt == "-a" or (kind == "long" and name == "--all"):
            if inv["shared"]:
                ctx.add(ASK, R_SWEEP.format(form="git commit " + opt))
        elif opt == "-m" or (kind == "long" and _prefix(name, "--message", 5)):
            texts.append(expand(val or "", inv["subs"]))
        elif kind == "long" and _prefix(name, "--trailer", 5):
            texts.append(val or "")
        elif opt == "-F" or (kind == "long" and _prefix(name, "--file", 4)):
            files.append(val or "")
    if files:
        texts.extend(inv["bodies"])
        texts.extend(_read_message_file(inv["repo"], f, inv["vars"]) for f in files)
    if not ALLOW_AI_TRAILER and any(ATTRIBUTION.search(t) for t in texts):
        ctx.add(DENY, R_ATTRIBUTION)


def _read_message_file(repo, name, variables):
    if name in ("-", "/dev/stdin"):
        return ""
    path = resolve_dir(repo, name, variables)
    try:
        with open(path, "r", encoding="utf-8", errors="replace") as f:
            return f.read(262144)
    except (OSError, TypeError):
        return ""


def check_add(inv, ctx):
    if not inv["shared"]:
        return
    sweeps, updates, paths = [], [], []
    for kind, name, val in parse_opts(inv["args"], "", {"--chmod", "--pathspec-from-file"}):
        opt = name if kind == "long" else "-" + str(name)
        if opt == "-A" or (kind == "long" and (_prefix(name, "--all", 3)
                                               or _prefix(name, "--no-ignore-removal", 13))):
            sweeps.append(opt)
        elif opt == "-u" or (kind == "long" and _prefix(name, "--update", 4)):
            updates.append(opt)
        elif kind == "long" and _prefix(name, "--pathspec-from-file", 6):
            paths.append(val or "")
        elif kind == "pos":
            paths.append(val)
    whole = [p for p in paths if os.path.normpath(p) == "."]
    if whole or (sweeps and not paths):
        ctx.add(DENY, R_ADD_ALL.format(form=(whole or sweeps)[0]))
    elif updates and not paths:
        ctx.add(ASK, R_SWEEP.format(form="git add " + updates[0]))
    for top in (p for p in paths if p in (":/", ":(top)", ":/.", ":(top).")):
        ctx.add(ASK, R_SWEEP.format(form="git add " + top))


def _is_force(kind, name):
    if kind == "short":
        return name == "f"
    return (kind == "long" and name.startswith("--for") and not name.startswith("--force-i")
            and ("--force".startswith(name) or "--force-with-lease".startswith(name)))


def check_push(inv, ctx):
    positional = []
    long_arg = {"--repo", "--receive-pack", "--exec", "--push-option"}
    for kind, name, val in parse_opts(inv["args"], "o", long_arg):
        if kind == "pos":
            positional.append(val)
        elif _is_force(kind, name):
            ctx.add(ASK, R_FORCE.format(form="git push " + (name if kind == "long" else "-f")))
        elif kind == "long" and _prefix(name, "--no-verify", 9):
            ctx.add(ASK, R_NO_VERIFY.format(form="git push " + name))
    refspecs = positional[1:]
    for k, spec in enumerate(refspecs):
        if spec == "tag" or (k > 0 and refspecs[k - 1] == "tag"):
            continue
        if spec.startswith("+"):
            ctx.add(ASK, R_FORCE.format(form="git push ... " + spec))
        if ctx.background and _late_bound(spec, inv):
            ctx.add(DENY, R_DEFERRED)
        src = spec.lstrip("+").split(":", 1)[0]
        if HEX_SRC.fullmatch(src) and not object_resolves(inv["repo"], src):
            ctx.add(DENY, R_UNRESOLVED.format(src=src, repo=inv["repo"]))


def sha_pin_subst(text):
    """True when text holds a $(git ... rev-parse ...) or backtick form that prints an
    object id; --abbrev-ref and --symbolic-full-name print a ref name instead."""
    for m in GIT_SUBST.finditer(text):
        body = m.group(1) or m.group(2)
        if REVPARSE_WORD.search(body) and not REVPARSE_NAME.search(body):
            return True
    return False


def _late_bound(spec, inv):
    """The refspec resolves $(git rev-parse ...) itself or via a variable set from one."""
    if sha_pin_subst(expand(spec, inv["subs"])):
        return True
    return any(name in inv["pins"] for name in VAR_REF.findall(spec))


def object_resolves(repo, rev):
    """False only when repo is a git repo and rev provably does not resolve."""
    if repo is None or not os.path.isdir(repo):
        return True
    try:
        inside = subprocess.run(["git", "-C", repo, "rev-parse", "--git-dir"],
                                capture_output=True, timeout=2)
        if inside.returncode != 0:
            return True
        found = subprocess.run(["git", "-C", repo, "cat-file", "-e", rev],
                               capture_output=True, timeout=2)
        return found.returncode == 0
    except (OSError, subprocess.SubprocessError):
        return True


def check_config(inv, ctx):
    long_arg = {"--file", "--blob", "--default", "--comment", "--type"}
    opts, positional = set(), []
    for kind, name, val in parse_opts(inv["args"], "f", long_arg):
        if kind == "pos":
            positional.append(val)
        else:
            opts.add(name if kind == "long" else "-" + str(name))
    keys = [p.lower() for p in positional]
    if not inv["shared"] or "core.hookspath" not in keys:
        return
    reading = bool(opts & {"--get", "--get-all", "--get-regexp", "--list", "-l"}) \
        or keys[0] in ("get", "list")
    writing = bool(opts & {"--unset", "--unset-all", "--add", "--replace-all"}) \
        or keys[0] in ("set", "unset") or keys[-1] != "core.hookspath"
    if writing and not reading and not (inv["private"] and _is_husky_write(opts, keys, positional)):
        ctx.add(ASK, R_HOOKSPATH.format(form="git config " + " ".join(positional)))


def _is_husky_write(opts, keys, positional):
    """Exactly `core.hooksPath .husky` (optionally `set` or `--add`), no scope or file option."""
    start = 1 if keys[0] == "set" else 0
    words = positional[start:]
    return (not opts - {"--add", "--local"} and len(words) == 2
            and words[0].lower() == "core.hookspath" and words[1] == ".husky")


def check_env(assigns, ctx):
    for a in assigns:
        name, _, value = a.partition("=")
        if name == "HUSKY" and value == "0":
            ctx.env_findings.append((ASK, R_HUSKY))
        elif name == "GIT_CONFIG_PARAMETERS" and "hookspath" in value.lower():
            ctx.env_findings.append((ASK, R_HOOKSPATH.format(form=name)))
        elif re.fullmatch(r"GIT_CONFIG_KEY_\d+", name) and value.lower() == "core.hookspath":
            ctx.env_findings.append((ASK, R_HOOKSPATH.format(form=name)))


def check_git(argv, cwd, state, ctx):
    repo, configs, sub, args = split_git(argv, cwd, state["vars"])
    if not ctx.in_scope(repo):
        return
    ctx.saw_git = True
    for pair in configs:
        if pair.split("=", 1)[0].lower() == "core.hookspath":
            ctx.add(ASK, R_HOOKSPATH.format(form="git -c " + pair))
    inv = dict(state, args=args, repo=repo, shared=not is_throwaway(repo),
               private=is_private_clone(repo, ctx.only_under))
    handler = {"commit": check_commit, "add": check_add,
               "push": check_push, "config": check_config}.get(sub)
    if handler:
        handler(inv, ctx)
    elif any(a.startswith("--no-veri") and "--no-verify".startswith(a.split("=")[0])
             for a in args):
        ctx.add(ASK, R_NO_VERIFY.format(form="git " + sub + " --no-verify"))


# ---------------------------------------------------------------- driver

def analyze(command, cwd, ctx, depth=0):
    if depth > MAX_DEPTH:
        if "git" in command and ctx.in_scope(cwd):
            ctx.add(ASK, R_TOO_DEEP)
        return
    text, subs, bodies = prescan(command)
    state = {"subs": subs, "bodies": bodies, "vars": {}, "pins": set()}
    stack = []
    for kind, payload in segments(tokenize(text)):
        if kind == "open":
            stack.append(cwd)
        elif kind == "close":
            cwd = stack.pop() if stack else cwd
        else:
            cwd = analyze_simple(payload, cwd, state, ctx, depth)
    for inner in subs:
        analyze(inner, cwd, ctx, depth + 1)


def _mktemp_dir(value, subs):
    """A stand-in path for D=$(mktemp -d [-p DIR] [TEMPLATE]), or None if unknowable."""
    whole = SUB_MARK.fullmatch(value)
    words = [w.strip("'\"") for w in subs[int(whole.group(1))].split()] if whole else []
    if len(words) < 2 or words[0] != "mktemp" or not any(
            w in ("-d", "--directory") or re.fullmatch(r"-[a-zA-Z]*d[a-zA-Z]*", w)
            for w in words[1:]):
        return None
    parent, template = tempfile.gettempdir(), None
    for k, w in enumerate(words[1:], start=1):
        if w in ("-p", "--tmpdir") and k + 1 < len(words):
            parent = words[k + 1]
        elif w.startswith("--tmpdir="):
            parent = w.split("=", 1)[1]
        elif not w.startswith("-") and words[k - 1] not in ("-p", "--tmpdir"):
            template = w
    if template and os.path.isabs(template):
        parent = os.path.dirname(template)
    elif template and "-t" not in words[1:] and not any(
            w in ("-p", "--tmpdir") or w.startswith("--tmpdir=") for w in words[1:]):
        return None  # a relative template lands in the working directory
    return None if "$" in parent else os.path.join(parent, "mktemp.dir")


def _literal_value(value, state):
    """Resolve an assignment value to a literal path-like string, or None."""
    made = _mktemp_dir(value, state["subs"])
    if made is not None:
        return made
    text = value.replace("$$", "0")
    if "`" in text or "\x01" in text:
        return None
    if any(name not in state["vars"] for name in VAR_REF.findall(text)):
        return None
    text = VAR_REF.sub(lambda m: state["vars"][m.group(1)], text)
    return None if "$" in text else text


def record_assignments(assigns, state):
    """Remember literal values (for cd "$D") and rev-parse pins (for pushes)."""
    for a in assigns:
        name, _, value = a.partition("=")
        literal = _literal_value(value, state)
        state["vars"].pop(name, None)
        state["pins"].discard(name)
        if sha_pin_subst(expand(value, state["subs"])):
            state["pins"].add(name)
        elif literal is not None:
            state["vars"][name] = literal


def analyze_simple(words, cwd, state, ctx, depth):
    """Judge one simple command; return the working directory after it."""
    assigns, argv = unwrap(words)
    check_env(assigns, ctx)
    if not argv:
        record_assignments(assigns, state)
        return cwd
    name = os.path.basename(argv[0])
    if name in ("cd", "pushd"):
        target = argv[1] if len(argv) > 1 else "~"
        return resolve_dir(cwd, target, state["vars"]) if target != "-" else None
    if name in ("export", "declare", "typeset"):
        exported = [w for w in argv[1:] if _is_assignment(w)]
        check_env(exported, ctx)
        record_assignments(exported, state)
    elif name == "eval":
        analyze(expand(" ".join(argv[1:]), state["subs"]), cwd, ctx, depth + 1)
    elif shell_payload(argv) is not None:
        analyze(expand(shell_payload(argv), state["subs"]), cwd, ctx, depth + 1)
    elif name == "git":
        check_git(argv, cwd, state, ctx)
    return cwd


def evaluate(payload, only_under=None):
    """Return [(level, reason), ...] for a PreToolUse payload; [] means no opinion."""
    if payload.get("tool_name") != "Bash":
        return []
    tool_input = payload.get("tool_input") or {}
    command = tool_input.get("command")
    if not isinstance(command, str) or "git" not in command:
        return []
    cwd = payload.get("cwd") or os.getcwd()
    ctx = Ctx(bool(tool_input.get("run_in_background")), only_under, cwd)
    analyze(command, cwd, ctx)
    if ctx.saw_git:
        for level, reason in ctx.env_findings:
            ctx.add(level, reason)
    return ctx.findings


def decision_json(findings):
    level = DENY if any(lv == DENY for lv, _ in findings) else ASK
    reasons = [r for lv, r in findings if lv == level]
    return {"hookSpecificOutput": {
        "hookEventName": "PreToolUse",
        "permissionDecision": level,
        "permissionDecisionReason": "git-guard: " + " | ".join(reasons),
    }}


def parse_only_under(args):
    """The --only-under DIR (or =DIR) root as a real path; None (judge everywhere)
    when absent, empty or relative."""
    for k, arg in enumerate(args):
        if arg == "--only-under" and k + 1 < len(args):
            value = args[k + 1]
        elif arg.startswith("--only-under="):
            value = arg.split("=", 1)[1]
        else:
            continue
        value = os.path.expanduser(value)
        return os.path.realpath(value) if os.path.isabs(value) else None
    return None


def main():
    try:
        only_under = parse_only_under(sys.argv[1:])
        findings = evaluate(json.loads(sys.stdin.read() or "{}"), only_under)
        if findings:
            sys.stdout.write(json.dumps(decision_json(findings)) + "\n")
    except Exception:  # fail open: a guard bug must never wedge a command
        return 0
    return 0


if __name__ == "__main__":
    sys.exit(main())
