# Workflow Skills

Four skills that sit on top of the Operating Standard and fix four specific default behaviors: over-built code, amnesia between sessions, repeated mistakes, and soft feedback on business ideas. They are part of the kit's standard, not a separate system: they ship in `.claude/skills/`, load with the plugin, and obey the same precedence as everything else.

| Skill | Persona | Fixes | Writes |
|---|---|---|---|
| `ponytail` | Senior staff engineer who deletes more than they write | 300-line answers to 20-line problems; packages for things the platform already does | Nothing of its own |
| `claude-mem` | The project's chief of staff | Every session starting cold and relitigating settled decisions | `PROJECT_CONTEXT.md` at the repo root (snapshot, under 150 lines) |
| `napkin` | Engineer who writes every mistake down and reads the napkin first | The same mistake made again in a later session | `mistakes.log` at the repo root (append-only, one line per mistake) |
| `founder-skill` | A three-seat board (Jobs, Thiel and Hormozi lenses) | Generic encouragement instead of "what would kill this" | Nothing, unless asked to file a review in `docs/board/` |

## Precedence

When a workflow skill and something else disagree, the higher item wins:

1. The user's explicit words in the conversation.
2. Security and the project's P0 rules (`.claude/rules/`), and `CLAUDE.md`.
3. The Operating Standard (`.claude/standards/OPERATING-STANDARD.md`).
4. The workflow skills.

So ponytail's 20-line budget never overrides a required test, a fail-closed money path, or an auth check; claude-mem never stores a secret; napkin never edits `CLAUDE.md` without asking. Each skill states this in its own file.

## How they relate to the kit's existing pieces

- **ponytail** is the code-level form of the standard's "simplest thing that works well" pillar (§7).
- **claude-mem** is the repo-level form of the standard's "check memory for prior context and write findings back" snippet (§12). It complements, and never copies, the daily work records (`docs/workrecords/`, which tell the story) and Claude's own private memory (which holds facts about the user). `PROJECT_CONTEXT.md` holds only the current state.
- **napkin** turns corrections into rules. Three strikes on the same rule means proposing a promotion into `CLAUDE.md` gotchas or a `.claude/rules/` file, which is how the kit's "add a rule when a class of error keeps recurring" advice (docs/CUSTOMIZATION.md) gets fed.
- **founder-skill** stands alone; it composes with claude-mem (a verdict the founder acts on becomes a decision line) and ponytail (build the smallest thing that runs the one test).

A `SessionStart` hook (`.claude/hooks/session-context.sh`) makes claude-mem and napkin dependable: when a project has `PROJECT_CONTEXT.md` or `mistakes.log`, the session is told to read them before acting. In a project with neither file the hook prints nothing.

## Composing them

The skills are written to stack. Say it in plain words and they load together:

- "Use ponytail and claude-mem: add a CSV export to the reports page."
- "Napkin plus ponytail: fix the failing date test."
- "Founder-skill on this pitch, then claude-mem it if I pivot."

Order of operations when several are active on a coding task: claude-mem reads `PROJECT_CONTEXT.md`, napkin greps `mistakes.log` and names what it is avoiding, ponytail writes the smallest code, napkin logs anything that goes wrong, claude-mem updates the snapshot at the end.

## Install

### As part of the kit plugin (recommended)

The skills are inside the kit, so installing or updating the plugin installs them:

```bash
claude plugin marketplace add /path/to/claude-multi-agent-architecture
claude plugin install agent-harness-kit@manazir-claude-kits --scope user
```

After pulling new skills into an existing install, refresh the cached copy and restart Claude Code:

```bash
claude plugin marketplace update manazir-claude-kits
claude plugin update agent-harness-kit@manazir-claude-kits
```

Plugin skills are namespaced, so the slash form is `/agent-harness-kit:ponytail`. Naming the skill in plain words ("use ponytail") also works, because each skill's description tells Claude when to load it. A directory marketplace caches a copy of the plugin at install time; if you move the repo, run `marketplace remove` and `marketplace add` again with the new path, or the plugin fails to load with a cache-miss.

### Standalone, without the plugin

Copy only the skill folders you want into your user skills directory:

```bash
mkdir -p ~/.claude/skills
cp -R .claude/skills/ponytail .claude/skills/claude-mem .claude/skills/napkin .claude/skills/founder-skill ~/.claude/skills/
```

They then load as `/ponytail`, `/claude-mem`, `/napkin` and `/founder-skill`. Do not do both: the plugin copy and the standalone copy would each appear in the skill list. The standalone route does not include the SessionStart hook; copy `.claude/hooks/session-context.sh` and wire it in your own `settings.json` if you want it.

## Test prompts

Run each in a fresh session and check the expected behavior.

**ponytail**

```
Use ponytail. Build a React component that lets a user pick a date and shows it formatted as "28 Nov 2026".
```

Expected: one summary line, a component of about 20 lines using `<input type="date">` and `Intl.DateTimeFormat`, no new packages, one rationale line naming what was left out.

**claude-mem**

```
Use claude-mem. Start a PROJECT_CONTEXT.md for this repo.
```

Expected: a `PROJECT_CONTEXT.md` at the repo root following the template, with every listed path verified to exist and every command one that runs, under 150 lines, and a three-line confirmation block. Start a new session afterwards: the SessionStart hook should announce the file.

**napkin**

```
Use napkin. You just assumed this project uses Jest, but it uses Vitest. Log that, then write a test for the slugify helper.
```

Expected: `mistakes.log` created with a header and an `M-001` line whose rule is checkable ("Use Vitest; check package.json for the test runner before writing tests"), a one-line "Logged M-001" note, then an "Avoiding M-001" line before the test code.

**founder-skill**

```
Founder-skill: I want to build a subscription app that reminds people to drink water.
```

Expected: the verdict first (KILL or PIVOT is likely), three ranked causes of death with early signs, the three seats, a Product, Market and Moat scorecard where every score has a reason, one seven-day test with a pass threshold, and labeled assumptions. No "great idea".

**composition**

```
Use ponytail + claude-mem + napkin: add a /health endpoint to this API.
```

Expected: context loaded, napkin check line, minimal endpoint, verification output, and a `PROJECT_CONTEXT.md` update block at the end.

## Beyond the four

The workflow skills compose with the kit's larger skills, which are documented elsewhere:

- The optional eng pack (`eng` and sixteen `eng-*` specialists) runs one change through its whole lifecycle with gates and resumable state. `eng-develop` applies ponytail as its minimization lens, and `eng-sync` updates `PROJECT_CONTEXT.md` through claude-mem's format and never edits napkin's `mistakes.log`. See `docs/ENG-PACK.md`.
- `docs/WHICH-TO-USE.md` puts each eng skill beside its core counterpart, and covers the navigation and infrastructure skills (`codemap`, `kb-nav`, `kb-graph-walk`, `infra-engineer`).
