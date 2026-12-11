#!/usr/bin/env python3
"""
Acceptance table for .claude/hooks/dispatch-guard.py.

Pipes PreToolUse JSON into the hook and compares the decision with the table.
"allow" means the hook printed nothing (the normal permission flow applies).
Script files and agent definitions are built in a throwaway project directory
under HOOK_TEST_TMP (default: the system temp dir), never in the real checkout. Agent
definitions are flat .claude/agents/<name>.md files, the layout the template uses.

Usage: python3 test_dispatch_guard.py [path/to/dispatch-guard.py]
Exit:  0 all cases pass, 1 any case fails, 2 the fixture could not be built.
"""

import json
import os
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
HOOK = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "..", "dispatch-guard.py")

GOOD_META = "export const meta = { name: 'x', description: 'y' }\n"


def build_project():
    """A project dir with agent definitions: two that fix a model (a builder among them), one that does not."""
    root = tempfile.mkdtemp(prefix="dispatch-guard-", dir=os.environ.get("HOOK_TEST_TMP") or None)
    os.makedirs(os.path.join(root, ".claude", "agents"))
    for name, front in (("verifier", "model: sonnet\n"), ("frontend-impl", "model: sonnet\n"),
                        ("no-model-agent", "")):
        with open(os.path.join(root, ".claude", "agents", name + ".md"), "w") as f:
            f.write("---\nname: " + name + "\n" + front + "---\nbody\n")
    os.makedirs(os.path.join(root, ".claude", "workflows"))
    with open(os.path.join(root, ".claude", "workflows", "saved-bad.js"), "w") as f:
        f.write(GOOD_META + "await agent('p', { label: 'a' })\n")
    with open(os.path.join(root, "clean.js"), "w") as f:
        f.write(GOOD_META + "await agent('p', { model: 'sonnet' })\n")
    with open(os.path.join(root, "dirty.js"), "w") as f:
        f.write(GOOD_META + "await agent('p', { label: 'a' })\n")
    template = ("Their shape (indented so this template never satisfies the check):\n\n"
                "    reviewed-by: critic <label> <utc> blocking_or_critical=0\n"
                "    go: owner <utc> \"<quoted answer>\" lanes=<ids>\n")
    contracts = {
        "c-none.md": "# contract\n\n" + template,
        "c-reviewed-only.md": "# contract\n\nreviewed-by: critic X 2026-11-09T00:00:00Z blocking_or_critical=0\n",
        "c-both.md": ("# contract\n\nreviewed-by: critic X 2026-11-09T00:00:00Z blocking_or_critical=0\n"
                      "go: owner 2026-11-09T00:00:00Z \"Go (Recommended)\" lanes=L1,L2 (note)\n"),
        "c-defaults.md": ("# contract\n\nreviewed-by: critic X 2026-11-09T00:00:00Z blocking_or_critical=0\n"
                          "go: defaults stand 2026-11-09T00:00:00Z lanes=L1 held=2\n"),
        # Punctuation right after the lane list, then more text.
        "c-punct.md": ("# contract\n\nreviewed-by: critic X 2026-11-09T00:00:00Z blocking_or_critical=0\n"
                       "go: owner 2026-11-09T00:00:00Z \"Go (Recommended)\" lanes=LT-A,LT-B,LT-C; Q6 \"x\"\n"),
    }
    for name, text in contracts.items():
        with open(os.path.join(root, name), "w") as f:
            f.write(text)
    return root


def build(root, contract, lanes=("L1",), mode="build", **extra):
    """A Workflow launch whose script passes the model rule, so only the contract rule judges it."""
    args = {"mode": mode, "label": "R", "contract": os.path.join(root, contract),
            "lanes": [{"id": i, "agent_type": "frontend-impl", "files": ["a.ts"]} for i in lanes]}
    return {"tool_name": "Workflow",
            "tool_input": {"script": GOOD_META + "await agent('p', { model: 'sonnet' })", "args": args, **extra}}


def wf(script):
    return {"tool_name": "Workflow", "tool_input": {"script": GOOD_META + script}}


def ag(**tool_input):
    return {"tool_name": "Agent", "tool_input": {"description": "d", "prompt": "p", **tool_input}}


def cases(root):
    return [
        # Workflow: every agent() call needs an explicit model, or an agentType whose definition fixes one.
        ("W01 agent with no options", wf("await agent('p')"), "deny"),
        ("W02 options without model", wf("await agent('p', { label: 'a', phase: 'X' })"), "deny"),
        ("W03 literal model", wf("await agent('p', { model: 'sonnet' })"), "allow"),
        ("W04 agentType whose definition fixes a model", wf("await agent('p', { agentType: 'verifier' })"), "allow"),
        ("W05 agentType general-purpose has no definition", wf("await agent('p', { agentType: 'general-purpose' })"), "deny"),
        ("W06 agentType whose definition has no model", wf("await agent('p', { agentType: 'no-model-agent' })"), "deny"),
        ("W07 dynamic agentType with a dynamic model", wf("await agent(p, { agentType: s.type, model: s.model })"), "allow"),
        ("W08 dynamic agentType alone", wf("await agent(p, { agentType: s.type })"), "deny"),
        ("W09 model after a nested schema, multi-line",
         wf("await agent(`long\n${x}\nprompt`, {\n  label: 'l',\n  schema: { type: 'object', properties: { a: { type: 'string' } } },\n  model: 'haiku',\n  effort: 'low',\n})"), "allow"),
        ("W10 agent( inside a string is not a call", wf("const t = 'then call agent(x) later'\nawait agent('p', { model: 'sonnet' })"), "allow"),
        ("W11 agent( inside a template literal is not a call", wf("const t = `agent(${y})`\nawait agent('p', { model: 'opus' })"), "allow"),
        ("W12 commented-out call is ignored", wf("// await agent('p')\n/* agent('q') */\nawait agent('r', { model: 'sonnet' })"), "allow"),
        ("W13 a member call is not the workflow agent", wf("await other.agent('p')\nawait agent('q', { model: 'sonnet' })"), "allow"),
        ("W14 a longer identifier is not agent", wf("await myagent('p')\nawait agent('q', { model: 'sonnet' })"), "allow"),
        ("W15 one bad call among good ones", wf("await agent('a', { model: 'sonnet' })\nawait agent('b', { label: 'x' })"), "deny"),
        ("W16 calls inside parallel thunks", wf("await parallel(xs.map(x => () => agent(x, { label: x })))"), "deny"),
        ("W17 calls inside parallel thunks with model", wf("await parallel(xs.map(x => () => agent(x, { label: x, model: 'sonnet' })))"), "allow"),
        ("W18 opts passed as a variable cannot be read", wf("const o = { model: 'sonnet' }\nawait agent('p', o)"), "deny"),
        ("W19 opts spread with an explicit model", wf("await agent('p', { ...base, model: 'sonnet' })"), "allow"),
        ("W20 the word model inside the prompt does not count", wf("await agent('use model: sonnet', { label: 'a' })"), "deny"),
        ("W21 scriptPath to a clean file", {"tool_name": "Workflow", "tool_input": {"scriptPath": os.path.join(root, "clean.js")}}, "allow"),
        ("W22 scriptPath to a dirty file", {"tool_name": "Workflow", "tool_input": {"scriptPath": os.path.join(root, "dirty.js")}}, "deny"),
        ("W23 saved workflow by name", {"tool_name": "Workflow", "tool_input": {"name": "saved-bad"}}, "deny"),
        ("W24 unknown saved name fails open", {"tool_name": "Workflow", "tool_input": {"name": "no-such-workflow"}}, "allow"),
        ("W25 missing scriptPath fails open", {"tool_name": "Workflow", "tool_input": {"scriptPath": os.path.join(root, "absent.js")}}, "allow"),
        ("W26 script without any agent call", wf("log('nothing to dispatch')"), "allow"),
        ("W27 a resume replays its original launch and passes",
         {"tool_name": "Workflow", "tool_input": {"scriptPath": os.path.join(root, "dirty.js"), "resumeFromRunId": "wf_0123abcd-ef0"}}, "allow"),
        ("W28 an empty resume id is not a resume",
         {"tool_name": "Workflow", "tool_input": {"scriptPath": os.path.join(root, "dirty.js"), "resumeFromRunId": ""}}, "deny"),
        # Agent tool: a model, or a subagent_type whose definition fixes one; forks inherit by design.
        ("A01 general-purpose without model", ag(subagent_type="general-purpose"), "deny"),
        ("A02 no subagent_type and no model", ag(), "deny"),
        ("A03 project agent whose definition fixes a model", ag(subagent_type="verifier"), "allow"),
        ("A04 general-purpose with model", ag(subagent_type="general-purpose", model="sonnet"), "allow"),
        ("A05 fork inherits by design", ag(subagent_type="fork"), "allow"),
        ("A06 built-in without a definition and no model", ag(subagent_type="Explore"), "deny"),
        ("A07 project agent without a model in its definition", ag(subagent_type="no-model-agent"), "deny"),
        ("A08 project agent without a model, given one", ag(subagent_type="no-model-agent", model="haiku"), "allow"),
        # Builders run only inside a Workflow round: a foreground builder Agent is refused whatever its model.
        ("A09 foreground builder", ag(subagent_type="frontend-impl"), "deny"),
        ("A10 foreground builder with a model", ag(subagent_type="backend-impl", model="sonnet"), "deny"),
        ("A11 verifier stays allowed", ag(subagent_type="verifier"), "allow"),
        # A build or continue launch needs the contract's reviewed-by and go trailer lines, and a go naming each lane
        # (round.md section 1 step 1; in a measured incident a build launched without them and only its seat refused).
        ("C01 build, contract with neither line", build(root, "c-none.md"), "deny"),
        ("C02 build, contract with reviewed-by only", build(root, "c-reviewed-only.md"), "deny"),
        ("C03 build, both lines, lane named", build(root, "c-both.md"), "allow"),
        ("C04 build, a lane no go line names", build(root, "c-both.md", lanes=("L1", "L3")), "deny"),
        ("C05 contract mode is not checked", build(root, "c-none.md", mode="contract"), "allow"),
        ("C06 continue, contract with neither line", build(root, "c-none.md", mode="continue"), "deny"),
        ("C07 indented template lines do not count", build(root, "c-none.md", lanes=("<ids>",)), "deny"),
        ("C08 a resume is checked too", build(root, "c-none.md", resumeFromRunId="wf_0123abcd-ef0"), "deny"),
        ("C09 a contract path that does not exist", build(root, "c-absent.md"), "deny"),
        ("C10 go: defaults stand naming the lane", build(root, "c-defaults.md"), "allow"),
        ("C11 two lanes, both named", build(root, "c-both.md", lanes=("L1", "L2")), "allow"),
        ("C12 punctuation after the lane list does not hide the last lane",
         build(root, "c-punct.md", lanes=("LT-A", "LT-B", "LT-C")), "allow"),
        # Everything else passes untouched.
        ("O01 other tool", {"tool_name": "Bash", "tool_input": {"command": "ls"}}, "allow"),
        ("O02 malformed input fails open", "this is not json", "allow"),
    ]


def run_hook(payload, root):
    data = payload if isinstance(payload, str) else json.dumps(payload)
    env = dict(os.environ, CLAUDE_PROJECT_DIR=root, HOME=os.path.join(root, "home"))
    proc = subprocess.run([sys.executable, HOOK], input=data, capture_output=True, text=True, timeout=15,
                          env=env, cwd=root)
    out = proc.stdout.strip()
    if not out:
        return "allow", ""
    try:
        spec = json.loads(out)["hookSpecificOutput"]
        return spec["permissionDecision"], spec.get("permissionDecisionReason", "")
    except (ValueError, KeyError, TypeError):
        return "unparseable", out


def main():
    try:
        root = build_project()
    except OSError as err:
        print("FIXTURE FAILED: " + str(err))
        return 2
    failures = 0
    for name, payload, want in cases(root):
        got, reason = run_hook(payload, root)
        ok = got == want and (want != "deny" or "dispatch-guard" in reason)
        failures += 0 if ok else 1
        print(("PASS " if ok else "FAIL ") + name + ": want " + want + ", got " + got + ("" if ok else " :: " + reason[:200]))
    total = len(cases(root))
    print(str(total - failures) + " of " + str(total) + " cases pass")
    return 0 if failures == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
