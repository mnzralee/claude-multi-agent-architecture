---
name: adopt
description: Adopt part of this kit into a new project. Inventories the project (languages, frameworks, package manager, test runner, CI, any existing .claude folder and CLAUDE.md), recommends packs with one reason each, shows the closure and every conflict with a dry run, copies only on approval and never over an existing file, then walks each CUSTOMIZE point (filled from the project's own files where provable, asked otherwise), runs the copied self-tests that can run, and reports unmet runtime requirements. Use from inside the new project when the user wants some of the kit, not all of it.
argument-hint: "[path to the kit] [pack:name or id ...]"
disable-model-invocation: true
---

# Adopt part of the kit

Run this from the root of the project that is adopting, with the kit available as a clone or as an installed plugin. It takes only what the project needs, plus what that needs, and adapts it. It never overwrites a file without showing a diff and getting a yes, never edits the kit, and never commits.

The engine is `.claude/skills/adopt/scripts/catalogue.mjs` (Node built-ins only). It reads the kit's generated `catalogue.json`, a map of every component with its purpose, files, dependencies, runtime needs and placeholders. `docs/CATALOGUE.md` in the kit is the readable version, one table per pack.

## Terms

- **Component**: an id `kind:name`, for example `skill:deliver`, `agent:verifier`, `rule:git-workflow`, `hook:git-guard`. A skill is its whole folder; a hook carries its test.
- **Pack**: a named group in `.claude/skills/adopt/packs.json`, with the packs it requires.
- **Closure**: the members, every required pack, and everything they run, import or dispatch, transitively (`depends_on`). A script can mark an object of agent names as a dispatch table with an `adopt-scan: dispatch-keys` comment on its opening line, and each key that names an agent is followed too. Pointers in prose (`cites`: a rule path, a standard, a `docs/` file, a `## Related` link) are not followed; each one that leaves the copied set is listed with its file and line, so you decide whether to add its target or edit the pointer. `--with-cites` follows them too.
- **CUSTOMIZE point**: a placeholder of the form `[CUSTOMIZE: what to put here]` in a copied file, listed by file and line. <!-- adopt-scan: ignore -->

## Step 1: find the kit and confirm the catalog is current

Set `KIT` to the kit root, the folder that holds `.claude-plugin/plugin.json`:

- the path the user gave, or a clone they name;
- for an installed plugin, three folders above the base directory Claude Code reports when it loads this skill (that directory ends in `.claude/skills/adopt`).

If neither is known, ask for the path. Then, from the project root:

```bash
node "$KIT/.claude/skills/adopt/scripts/catalogue.mjs" info     # kit root, plugin name and version, install command
node "$KIT/.claude/skills/adopt/scripts/catalogue.mjs" check    # exit 0: catalog and docs match the files
```

If `check` exits 1, stop and show its FAIL lines: the kit's catalog is stale, and a closure computed from it could miss files. In a clone the fix is `build`, then `docs`, then `check` in the kit, which is a change to the kit: ask first.

## Step 2: inventory the project (read only)

Collect evidence, each item with the file that proves it. Read; do not run installers or builds.

| Signal | Where to look |
|---|---|
| Languages | file extensions under version control (`git ls-files`), skipping vendored and generated folders |
| Frameworks | `package.json` dependencies, `pyproject.toml` or `requirements*.txt`, `go.mod`, `Cargo.toml`, `Gemfile`, `pom.xml` or `build.gradle` |
| Package manager | the lockfile: `pnpm-lock.yaml`, `yarn.lock`, `package-lock.json`, `bun.lockb`, `poetry.lock`, `uv.lock` |
| Test runner | config files (`vitest.config.*`, `jest.config.*`, `playwright.config.*`, `pytest.ini`, a `[tool.pytest]` table) and the `test` script |
| CI | `.github/workflows/`, `.gitlab-ci.yml`, `.circleci/`, `azure-pipelines.yml`, a pre-push hook (`.husky/`, `.git/hooks/pre-push`) |
| Containers and infra | `Dockerfile*`, `compose*.yml`, Kubernetes manifests, Helm charts, Terraform |
| Existing Claude setup | `.claude/` (agents, skills, rules, hooks, `settings.json`), `CLAUDE.md`, `AGENTS.md` |

Write the inventory as a short table: signal, value, evidence path.

## Step 3: recommend packs, one reason each

Read the pack table in `$KIT/docs/CATALOGUE.md` for each pack's size and closure. Recommend from the evidence, never from habit:

| Evidence | Pack |
|---|---|
| Any project that will run multi-step agent work | `core` |
| TypeScript or JavaScript sources | `code-quality` |
| A UI framework, a design system, or a marketing site | `design`, and `frontend` for building and testing it |
| Scroll-driven or animated pages | `motion` (requires `design`) |
| A server framework, an ORM or migrations | `backend` |
| Dockerfiles, manifests, charts, Terraform | `infra` |
| Work that spans several lanes or releases | `delivery` |
| A test suite whose green you want to trust, or dead code to retire | `verification` |
| A large docs or decisions folder | `knowledge-base` |
| Long sessions, or the same mistakes made twice | `memory-and-learning` |
| The user asks for a full engineering lifecycle with gates | `eng` |

Name each recommended pack with its one reason and its evidence, and name the packs you leave out. If the project already has its own equivalent of a component (an existing rule or agent with the same job), say so: the dry run will show it as a CONFLICT or as a duplicate under another name. Ask the user to confirm the packs and any extra ids before going on.

## Step 4: dry run, closure and conflicts

```bash
node "$KIT/.claude/skills/adopt/scripts/catalogue.mjs" copy . pack:core pack:design --dry-run
```

Show the user, in this order:

1. The closure line (components, files) and the `WOULD COPY` count.
2. Every `CONFLICT`: the project already has that path with different content. For each one show `diff -u <project file> "$KIT/<same path>"` and ask: keep the project's file, take the kit's file, or merge by hand. Take the kit's file only after a yes for that file.
3. `SAME` files: already present and identical; nothing to do.
4. Pointers that leave the copied set: for each, offer to add its target by id or to keep it and fix the pointer in Step 6.
5. The runtime lines that say `NOT FOUND`.

Exit 1 from the dry run means at least one CONFLICT; it is a report, not a failure of the tool.

## Step 5: copy on approval

After the user approves the packs and has answered each conflict, run the same command without `--dry-run`. The copy writes only missing files, keeps file modes, and reports every conflict again; nothing is merged for you. Keep its output: Step 6 walks the list it prints.

## Step 6: walk the CUSTOMIZE points, one at a time

For each point the copy printed (file and line), in file order:

1. Read the surrounding lines so you know what the placeholder controls.
2. If the project's own files prove the value, fill it and say which file proves it (for example the test command from the `test` script in `package.json`, the package manager from the lockfile, the source layout from the folder listing, the gate commands from the CI file).
3. If nothing proves it, ask the user. Never guess a command, path, port, name or credential.
4. If the user defers, leave the placeholder in place and list it in the final report.

The copy lists placeholders inside test and fixture files separately. Most are planted test data that a self-test expects verbatim; change one only when it is a real setting (for example a self-test's temporary folder), and say which.

Then handle the pointers kept in Step 4 (add the target, or reword the pointer so it no longer names a missing file) and the manual steps the copy printed: hooks do nothing until they are registered in the project's `.claude/settings.json` (snippets in the kit's `docs/HOOKS-OPT-IN.md` and its own `.claude/settings.json`); show the exact diff to the settings file and apply it only after a yes. If the project keeps a list of agents and skills in `CLAUDE.md`, propose the additions as a diff in the same way.

## Step 7: run the self-tests that can run

The copy printed a `self-tests in the closure` list, each with what it needs. From the project root, run every one whose needs are met, one at a time, and quote its summary line and exit code verbatim. For one that cannot run (a missing `playwright`, `python3` or CLI), say which need is missing; never install anything without asking. Exit 77 means the test skipped itself because a need was missing (the design-director self-test does this when playwright cannot be resolved): report it as SKIPPED, not as a failure. `deliver-round.test.mjs` prints a `note: not installed` line for agent types the workflow names that this project did not copy; that is information, not a failure.

## Step 8: report

- Packs and extra ids adopted, each with its reason.
- Files copied, files already the same, conflicts and how each was settled.
- CUSTOMIZE points: filled (with the proving file), answered by the user, left open (file and line).
- Pointers left out of the copy and what was done with each.
- Runtime requirements not met, from the copy's runtime lines.
- Self-test results, verbatim, and the ones skipped with the reason.
- Manual steps still open, for example hook registration the user declined.

Leave committing to the user.

## For kit contributors

`catalogue.json` and `docs/CATALOGUE.md` are generated; never edit them by hand. After adding, renaming or removing a component, place it in a pack (or in `standalone` with a reason) in `.claude/skills/adopt/packs.json`, then:

```bash
node .claude/skills/adopt/scripts/catalogue.mjs build && node .claude/skills/adopt/scripts/catalogue.mjs docs
node .claude/skills/adopt/scripts/catalogue.mjs check          # exit 0, or each FAIL line says what to fix
node .claude/skills/adopt/scripts/catalogue.mjs --self-test    # fixture kits in a temporary folder
node .claude/skills/adopt/scripts/catalogue.mjs closure pack:design
```

`check` fails when the catalog or its docs are stale, a dependency or pointer names a component that does not exist, a pack lists an unknown id, or a component sits in no pack. A known dangling reference in a file you cannot change goes in `ignored_references` with a reason. A line that ends in the pragma `adopt-scan: ignore` (a Markdown line may wrap it in an HTML comment) is not scanned, nor are the lines between one ending in `adopt-scan: off` and one ending in `adopt-scan: on`; the script's own fixtures use this.

## Related

- `docs/CATALOGUE.md`: every pack and component, generated from `catalogue.json`
- `docs/CUSTOMIZATION.md`: the three ways to adopt the kit, and how to adapt what you copied
- `docs/HOOKS-OPT-IN.md`: hook wiring snippets for a scaffold copy
- `.claude/skills/adopt/packs.json`: the hand-authored pack map
