# Evidence ladder, blind spots, verdicts and removal order

Read by the orchestrator of a retire audit and by anyone judging a register. The workflow (`.claude/workflows/retire-audit.js`) carries a compact copy of the blind-spot table in its cached prompt prefix; `.claude/workflows/__tests__/retire-audit.test.mjs` fails when the two lists of ids differ.

The incidents in the "Where it bit" column were measured during two rounds of a whole-codebase legacy sweep in one multi-repository project, before this skill existed. They are kept, anonymized, because each one is the reason its row is there.

## 1. The ladder: cheapest rung first, a model only on what the rungs leave

| Rung | What | Cost | Who |
|---|---|---|---|
| 0 | The ledger: the same evidence was judged before | none | `retire-scan.mjs` |
| 1 | knip with test files removed from the entry points: unused files, exports, types | seconds of CPU | `retire-scan.mjs` |
| 2 | Referrers by whole-word or import-specifier search inside the repository: production, test, docs, config; and citations in plans, skills, scripts and baselines of the project (`CITED_IN` in `scripts/lib/retire-core.mjs`; work records, audit registers, the ledger and this skill are left out) | seconds of CPU | `retire-scan.mjs` |
| 3 | History: last touched, commits in 90 days; hotspot ranking: lines, churn, markers | seconds of CPU | `retire-scan.mjs` |
| 3b | A second instrument with its own blind spots: the editor's "find references", a code map, or a dependency graph tool (`[CUSTOMIZE: your second instrument, for example a madge or dependency-cruiser query]`) | seconds, no model | the orchestrator and the seats |
| 4 | Judgment on what is left: the blind spots a search cannot see | model, sonnet | workflow Audit |
| 5 | Refutation: six distinct blind spots tried against each survivor | model, opus | workflow Attack |
| 6 | The one gated removal run: type check, knip, ratchet checks, the tests that cover the touched files | CPU | the removal commits |
| 7 | Confirm the second instrument agrees afterwards: nothing finds what went, and the structure shrank by the amount removed | seconds | the orchestrator |

A rung that finds a live consumer ends the candidate there. Rung 6 is the authority: an audit proposes, the repository's own gates dispose.

## 2. Blind spots

The ids are stable; the workflow names them in its prompt and counts how many distinct ones an adversary used.

| id | Blind spot | How to look | Where it bit |
|---|---|---|---|
| B1 | Test importers: tests import it, and a removal must pass the test configuration type check too | search `__tests__`, `e2e`; read the test tsconfig; an app that excludes tests from `tsconfig.json` and has no export ratchet hides these | the claim "zero uses outside the declaring file" was false for 51 of 171 symbols in one admin app |
| B2 | Barrel re-exports and same-name twins | search `export * from` and `export { X } from`; check whether the reachability gate matches by symbol name | stripping 150 "redundant" dead-export register rows broke `tsc` in 12 places, because five names were re-exported by barrels |
| B3 | Computed imports, dynamic `import()`, convention-resolved routes | read the router's special files and route handlers, and every template-literal `import()` | a latent consumer of a removed page lived in a deployed worker |
| B4 | Configuration: package scripts, hooks, workflows, test and lint configs, globs | search `package.json`, `.husky`, `.github`, `*.config.*`, `knip.json` | a coverage package looked unused while three agent instructions taught `--coverage` |
| B5 | Documents and skills that teach it | search `.claude`, `docs` (`[CUSTOMIZE: your documentation folders]`) | a skill taught a design token by name, so the token was held |
| B6 | Other repositories, sibling clones and shared packages | search every repository and package directory you can reach, not only the one scanned | the scan reads one repository by design |
| B7 | Runtime use: deployed workers, service worker precache, logs over a stated window with a positive control | read the request or application log window (`[CUSTOMIZE: log store]`); a zero count proves nothing beyond its window | the request-log window was 4.6 days, so a zero was evidence of nothing more |
| B8 | Owner decisions, plans and register acceptance rows that name it | search the decision, plan and program folders (`[CUSTOMIZE: docs/decisions, docs/plans]`) | a standing owner decision the auditor had not cited; an open plan whose acceptance named the spec an auditor wanted to delete |
| B9 | Cascade: what its removal strands | after the removal, `tsc --noUnusedLocals`; name stranded exports, helpers, tests, catalog keys, baseline rows | one app took two to three rounds to reach a fixed point; another had no compiler flag that catches an unused import |
| B10 | Shrink-only ratchet baselines and dead-export registers that name it | search `*.baseline.json` and the dead-export register; removal is a deliberate tighten, never a regenerate | one component was named by two ratchet baselines |
| B11 | Generated code, codegen entry points, catalog keys | search for generators and translation `messages/*.json` keys | a service-worker type declaration looked unused, but `tsc` fails without it |
| B12 | A credential-class, money-path or step-up function filed as harmless | read the body, not the name | a credential-class function was filed as a harmless cookie reader |

## 3. Verdicts and what they allow

| Verdict | Meaning | Allows |
|---|---|---|
| READY | audited REMOVE or REMOVE_AFTER_CONDITIONS and survived six blind spots | plan and remove |
| READY_WITH_CORRECTIONS | removable, but the adversary corrected the edit list or found a consumer to migrate first | plan with the corrections |
| UNATTACKED | audited removable, depth `verify`, never refuted | nothing: re-run at depth `attack` |
| HELD | refuted, or the adversary used fewer than six blind spots | nothing; the reason is recorded |
| KEEP | a live consumer, or a deliberate guard or contract | nothing; the consumer is recorded |
| NEEDS_OWNER | an owner decision, a plan or a risk class decides it | a question to the owner with a recommendation |
| COULD_NOT_ESTABLISH | the evidence was missing or untrustworthy; the search could not have matched | a better search, never an assumption of absence |

A candidate of class REPORT_ONLY is never READY. The scan assigns the class from the path (`classify` in `scripts/lib/retire-core.mjs`, `[CUSTOMIZE]`): `data-schema` (Prisma, migrations, SQL schema), `contract` (on-chain contracts), `infra`, and `money, identity or credential path`. A document another person owns, a shared remote branch and a backend contract (route, flag, config key) are also owner calls and are out of the scan's reach: file them as NEEDS_OWNER by hand.

## 4. Removal order (separate from the audit, always gated)

1. Audit, then decision, then code, then tables last. A database table is dropped only on an explicit instruction and a fresh verified backup (`.claude/rules/database-safety.md`).
2. One file or one logical change per commit, by pathspec; each commit passes on its own (`.claude/rules/git-workflow.md`).
3. Leaves before what they strand. Delete the importer before the thing it imports only when the importer is dead too.
4. Un-export before delete only when a cascade requires it. Run the touched workspace's type check with unused-locals reporting until it reaches a fixed point.
5. A baseline or register that names the thing is tightened as its own named step with the checker's tighten mode; never regenerate, never `--write-baseline`.
6. Documents that teach the removed thing are edited in the same commit as the removal (`.claude/rules/anti-entropy.md`, rule 8).
7. Run the gates when the host is quiet; under load one app's type check took about ten minutes and four tests timed out on unmodified code.

## 5. Register format

`[CUSTOMIZE: docs/audits]/RETIRE-REGISTER-<scope-slug>-<YYYY-MM-DD>.md`, written in the developer's voice, with:

- the scope line (repository, paths, head SHA, engine, whether the working tree was dirty in scope);
- the answer in one paragraph (counts by verdict, what was reused from the ledger, what the run cost in agents);
- one table per verdict: id, what it is, evidence in one line, impact (files, lines, tests), risks, conditions;
- NEEDS_OWNER with a recommendation and its cost;
- lens findings with their path:line anchors;
- what was NOT RUN (other repositories, the log window, any gate) stated plainly;
- the removal plan when depth was `plan`.

The machine record is `<ledger-dir>/<repo>.ledger.json` (default `[CUSTOMIZE: docs/audits/retire]`, `--ledger-dir` to change it), written only by `retire-scan.mjs record`, never by hand.

## 6. What the scan cannot see

- Dead branches inside a live function, duplicated knowledge, accidental complexity, repeated queries or calls: these are the lens review's job, aimed only at the ranked hotspot files.
- Anything knip does not model: dynamic use, reflection, runtime configuration. B3 and B7 exist for these.
- A repository without `knip.json` is analyzed with a synthesized configuration; findings there are low confidence until a configuration is added.
- Other repositories (B6), deployed workers and logs (B7): the scan reads one repository.

## 7. Traps met while building this, so the next reader does not meet them

- knip's JSON is preceded by whatever a config logs first (a Playwright config that prints a line on load is enough), so the output is not parseable as it stands; the scan reads from the first line that starts with `{`.
- `knip --production` reports nothing but dependencies unless the entry patterns carry the `!` suffix; the scan builds its own configuration without test entries instead.
- knip's vitest plugin adds every test file as an entry point, which hides code reachable only from its own test; the generated configuration turns the plugins off.
- A floating `npx knip` fetches whatever is latest; the scan uses the pinned binary in the repository and refuses to run without it.
- The knip report is cached by head and by the hash of the working-tree changes, so a cached run never describes a tree that has since moved.
