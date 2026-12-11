#!/usr/bin/env python3
"""
dispatch-guard: PreToolUse hook for the Workflow and Agent tools. Opt-in: see docs/HOOKS-OPT-IN.md.

Why: in a measured incident three workflows (about 60 agents) were launched with no model on any agent() call, so
every agent inherited the session's top model and the account reached its usage limit mid-day. The same miss had been
written down as a lesson twelve times before; a remembered rule did not hold, so the harness now refuses the dispatch
and puts the tier table in front of the author at the moment of need.

DENY (Workflow): an agent() call in the script (inline `script`, a `scriptPath`, or a saved `name` under
  .claude/workflows/<name>.js) whose options carry no `model` key and no `agentType` naming a definition that fixes
  a model (.claude/agents/<name>.md frontmatter first, then the legacy <name>/AGENT.md; project, then ~/.claude).
  Options passed as a variable cannot be read and are refused; `model: undefined` or `model: null` counts as no model.
DENY (Agent): no `model` and a `subagent_type` (default general-purpose) without a definition that fixes one. A fork
  (subagent_type "fork") inherits the parent's model and context by design and passes.
DENY (Agent): a `subagent_type` that writes code (frontend-impl, backend-impl, infra-impl, cqrs-specialist,
  db-specialist, docker-deploy: the template's builders; edit WRITER_TYPES to match your roster), whatever the model:
  builders run only inside a Workflow round, because a foreground builder stalls the whole session with it (a
  measured incident: 10.3 hours).
DENY (Workflow, contract rule): a launch whose `args.mode` is build or continue and whose `args.contract` file has no
  line starting `reviewed-by: ` or none starting `go: `, or a lane of `args.lanes` that no go line's `lanes=` names
  (round.md section 1 step 1). Indented template lines do not count. A resume is checked too: the trailer can be
  appended without changing the script or args, so the resume still replays from cache. A contract path that does not
  exist is refused with its reason. Why: in a measured incident a build round launched without the trailer and only
  the build seat's own premise check refused it.

Strings, template-literal text and comments are masked before scanning, so "agent(" inside a prompt is not a call;
code inside ${...} is still scanned. Member calls (x.agent) and longer identifiers (myagent) are not the workflow agent.

Output follows the PreToolUse schema used by git-guard.py: hookSpecificOutput with permissionDecision "deny" and a
permissionDecisionReason. A passing dispatch prints nothing and exits 0, so the normal permission flow applies.
FAIL OPEN: an unreadable script, an unknown saved name, malformed input or any internal error prints nothing.
"""

import json
import os
import re
import sys

CALL = re.compile(r"(?<![\w$.])agent\s*\(")
LITERAL_NAME = re.compile(r"""^(['"`])([\w.-]+)\1$""")
FORK = "fork"
DEFAULT_AGENT = "general-purpose"
# Agent types that write code: they run only inside a Workflow round, never as a foreground Agent dispatch.
# [CUSTOMIZE: the builder agent names in your .claude/agents/ roster]
WRITER_TYPES = frozenset({"frontend-impl", "backend-impl", "infra-impl", "cqrs-specialist", "db-specialist",
                          "docker-deploy"})
BUILDER_REFUSAL = ("dispatch-guard: builders run only inside a Workflow round (.claude/skills/deliver/references/"
                   "round.md section 1); a foreground builder stalls the session with it (a measured incident: 10.3 h).")
CONTRACT_MODES = frozenset({"build", "continue"})
TRAILER_KEYS = ("reviewed-by: ", "go: ")
# Lane ids are file-safe names (letters, digits, dot, dash, underscore), so the list ends at the first other character:
# a go line can read "lanes=LT-A,LT-B,LT-C; Q6 ...".
GO_LANES = re.compile(r"\blanes=([\w.,-]+)")
CONTRACT_REFUSAL = ("dispatch-guard: a build or continue launch needs its contract's trailer lines (.claude/skills/deliver/"
                    "references/round.md section 1 step 1): {why}. Append with cat >>: 'reviewed-by: critic <label> <utc> "
                    "blocking_or_critical=0' and 'go: owner <utc> \"<verbatim answer>\" lanes=<ids>' (or 'go: defaults "
                    "stand <utc> lanes=<ids>'), the go lines naming every lane of the launch.")
TIERS = ("Every dispatched agent names its tier: model 'haiku' (effort 'low') for greps, counts and listings; "
         "'sonnet' (the default) for mapping, tracing, writing from verified sources, testing, verifying and fixing; "
         "'opus' only for the one design, synthesis or security judgment a workflow needs. Or use an agentType whose "
         "definition fixes a model (verifier, tester, prompt-writer, reviewer, ...). Shared rules first and identical "
         "across siblings, the per-agent part last, so the prompt cache hits. Concurrency cap: "
         ".claude/skills/deliver/references/dispatch.md, Fan-out budget. Tiers: "
         ".claude/standards/OPERATING-STANDARD.md section 2 and docs/MODEL-ROUTING.md.")


def mask(src):
    """Copy of src with string, template-text and comment characters replaced by spaces (newlines kept)."""
    out, stack, i, n = list(src), [["code", 0]], 0, len(src)

    def blank(a, b):
        for k in range(a, min(b, n)):
            if out[k] != "\n":
                out[k] = " "

    while i < n:
        top, c, nxt = stack[-1], src[i], src[i + 1] if i + 1 < n else ""
        if top[0] == "tpl":
            if c == "\\":
                blank(i, i + 2)
                i += 2
            elif c == "`":
                stack.pop()
                i += 1
            elif c == "$" and nxt == "{":
                blank(i, i + 2)
                stack.append(["code", 0])
                i += 2
            else:
                blank(i, i + 1)
                i += 1
            continue
        if c == "/" and nxt == "/":
            end = src.find("\n", i)
            end = n if end < 0 else end
            blank(i, end)
            i = end
        elif c == "/" and nxt == "*":
            end = src.find("*/", i + 2)
            end = n if end < 0 else end + 2
            blank(i, end)
            i = end
        elif c in "'\"":
            j = i + 1
            while j < n and src[j] != c and src[j] != "\n":
                j += 2 if src[j] == "\\" else 1
            blank(i + 1, j)
            i = j + 1
        elif c == "`":
            stack.append(["tpl"])
            i += 1
        elif c == "{":
            top[1] += 1
            i += 1
        elif c == "}" and top[1] == 0 and len(stack) > 1:
            blank(i, i + 1)
            stack.pop()
            i += 1
        else:
            if c == "}":
                top[1] -= 1
            i += 1
    return "".join(out)


def close_paren(m, start):
    """Index of the ) matching the ( just before start, scanning masked text; -1 if unbalanced."""
    depth = 1
    for k in range(start, len(m)):
        if m[k] in "([{":
            depth += 1
        elif m[k] in ")]}":
            depth -= 1
            if depth == 0:
                return k
    return -1


def split_top(m, a, b):
    """(start, end) spans of the comma-separated items of m[a:b] at nesting depth 0."""
    spans, depth, s = [], 0, a
    for k in range(a, b):
        if m[k] in "([{":
            depth += 1
        elif m[k] in ")]}":
            depth -= 1
        elif m[k] == "," and depth == 0:
            spans.append((s, k))
            s = k + 1
    spans.append((s, b))
    return [(x, y) for x, y in spans if m[x:y].strip()]


def object_keys(src, m, a, b):
    """{key: value text} for the properties of the object literal m[a:b] ('{' at a); '...' marks a spread."""
    keys = {}
    for x, y in split_top(m, a + 1, b - 1):
        item = src[x:y].strip()
        if item.startswith("..."):
            keys.setdefault("...", item)
            continue
        colon = next((k for k in range(x, y) if m[k] == ":" and m[x:k].count("(") == m[x:k].count(")")), -1)
        raw_key = (src[x:colon] if colon >= 0 else src[x:y]).strip().strip("'\"`")
        keys[raw_key] = src[colon + 1:y].strip() if colon >= 0 else raw_key
    return keys


def definition_model(name, project):
    """The model a named agent definition fixes, or None."""
    home = os.path.expanduser("~")
    for base in (os.path.join(project, ".claude", "agents"), os.path.join(home, ".claude", "agents")):
        for path in (os.path.join(base, name + ".md"), os.path.join(base, name, "AGENT.md")):
            if not os.path.isfile(path):
                continue
            with open(path, encoding="utf-8") as f:
                text = f.read()
            parts = text.split("---", 2)
            front = parts[1] if text.startswith("---") and len(parts) == 3 else ""
            hit = re.search(r"^model:\s*(\S+)", front, re.M)
            value = hit.group(1).strip("'\"") if hit else ""
            return value if value and value != "inherit" else None
    return None


def call_problem(src, m, open_at, project):
    """Why one agent() call (its '(' at open_at) has no tier, or None when it has one."""
    end = close_paren(m, open_at + 1)
    if end < 0:
        return None
    args = split_top(m, open_at + 1, end)
    if len(args) < 2:
        return "no options"
    x, y = args[1]
    first = x + len(m[x:y]) - len(m[x:y].lstrip())
    if m[first] != "{":
        return "options are a variable the guard cannot read"
    keys = object_keys(src, m, first, y if m[y - 1] == "}" else src.rfind("}", first, y) + 1)
    model = keys.get("model")
    if model is not None and model not in ("undefined", "null", "''", '""'):
        return None
    kind = keys.get("agentType")
    literal = LITERAL_NAME.match(kind or "")
    if literal and definition_model(literal.group(2), project):
        return None
    if literal:
        return "agentType '" + literal.group(2) + "' has no definition that fixes a model"
    return "dynamic agentType with no model" if kind else "options carry no model"


def workflow_script(tool_input, project):
    if isinstance(tool_input.get("script"), str) and tool_input["script"].strip():
        return tool_input["script"]
    path = tool_input.get("scriptPath")
    if not path and tool_input.get("name"):
        for base in (os.path.join(project, ".claude", "workflows"), os.path.expanduser("~/.claude/workflows")):
            candidate = os.path.join(base, str(tool_input["name"]) + ".js")
            if os.path.isfile(candidate):
                path = candidate
                break
    if not path or not os.path.isfile(path):
        return None
    with open(path, encoding="utf-8") as f:
        return f.read()


def judge_workflow(tool_input, project):
    # A resume must reuse its original script byte for byte to replay finished agents from cache; the tier decision
    # was made at the original launch, and refusing here would force a costly fresh run.
    if str(tool_input.get("resumeFromRunId") or "").strip():
        return []
    src = workflow_script(tool_input, project)
    if src is None:
        return []
    m = mask(src)
    problems = []
    for hit in CALL.finditer(m):
        why = call_problem(src, m, hit.end() - 1, project)
        if why:
            problems.append("line " + str(m.count("\n", 0, hit.start()) + 1) + ": " + why)
    return problems


def launch_args(tool_input):
    args = tool_input.get("args")
    if isinstance(args, str):
        try:
            args = json.loads(args)
        except ValueError:
            return None
    return args if isinstance(args, dict) else None


def go_lanes(lines):
    """Every lane id the contract's go lines name in their lanes= field."""
    named = set()
    for line in lines:
        hit = GO_LANES.search(line) if line.startswith("go: ") else None
        if hit:
            named.update(x for x in hit.group(1).split(",") if x)
    return named


def contract_problem(tool_input):
    """Why a build or continue launch lacks its contract trailer, or '' when it has it (or is not such a launch)."""
    args = launch_args(tool_input)
    if args is None or args.get("mode") not in CONTRACT_MODES or not isinstance(args.get("contract"), str):
        return ""
    path = args["contract"]
    if not os.path.isfile(path):
        return "the contract " + path + " does not exist"
    with open(path, encoding="utf-8") as f:
        lines = f.read().splitlines()
    missing = [k.strip() for k in TRAILER_KEYS if not any(line.startswith(k) for line in lines)]
    if missing:
        return "no line starting " + " or ".join("'" + k + "'" for k in missing) + " in " + path
    ids = [str(lane.get("id")) for lane in args.get("lanes") or [] if isinstance(lane, dict)]
    unnamed = [i for i in ids if i not in go_lanes(lines)]
    return ("lane(s) " + ", ".join(unnamed) + " named by no go line in " + path) if unnamed else ""


def judge_agent(tool_input, project):
    if str(tool_input.get("model") or "").strip():
        return []
    kind = str(tool_input.get("subagent_type") or DEFAULT_AGENT)
    if kind == FORK or definition_model(kind, project):
        return []
    return ["subagent_type '" + kind + "' with no model, and no definition that fixes one"]


def model_refusal(problems, what):
    """The deny reason for dispatches that name no model tier."""
    return ("dispatch-guard: " + str(len(problems)) + " " + what + " without a model ("
            + "; ".join(problems[:12]) + ("; ..." if len(problems) > 12 else "") + "). " + TIERS)


def refusal(tool, tool_input, project):
    """The full deny reason for a Workflow or Agent dispatch, or '' when it passes."""
    if tool == "Workflow":
        why = contract_problem(tool_input)
        if why:
            return CONTRACT_REFUSAL.format(why=why)
        problems, what = judge_workflow(tool_input, project), "agent() call(s)"
    elif tool == "Agent":
        if str(tool_input.get("subagent_type") or "") in WRITER_TYPES:
            return BUILDER_REFUSAL
        problems, what = judge_agent(tool_input, project), "Agent dispatch"
    else:
        return ""
    return model_refusal(problems, what) if problems else ""


def main():
    try:
        payload = json.loads(sys.stdin.read())
        project = os.environ.get("CLAUDE_PROJECT_DIR") or payload.get("cwd") or os.getcwd()
        reason = refusal(payload.get("tool_name"), payload.get("tool_input") or {}, project)
    except Exception:  # fail open: a broken guard must never block work silently or crash the turn
        return 0
    if reason:
        print(json.dumps({"hookSpecificOutput": {
            "hookEventName": "PreToolUse",
            "permissionDecision": "deny",
            "permissionDecisionReason": reason,
        }}))
    return 0


if __name__ == "__main__":
    sys.exit(main())
