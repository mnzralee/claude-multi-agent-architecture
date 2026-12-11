# Database checklists

Load this file at workflow step 3 of SKILL.md (design) and again at step 9 (recovery). Each line is a check, then what proves it. A check that cannot be proven is UNKNOWN, never PASS. The safe method differs by engine and version, so the MG- record names the engine's own method. Numeric limits are in [risk-and-gates.md](../../eng/references/risk-and-gates.md), section 17.

## 1. Schema evolution

Expand and contract, phase by phase.

- Expand. The change is additive and compatible with the running code: a new nullable column, a new table, a new index built by an online method. Proof: old code passes its tests on the new schema.
- Deploy compatibility. The new application version works with both structures. Proof: the deploy order in the MG- record (migration job before application rollout), and a test of old code on new schema and new code on old.
- Dual write, if required. Both structures are written together and the source of truth is named. Proof: a reconciliation query shows zero divergence over the compatibility window.
- Backfill. Idempotent, checkpointed, resumable, in batches within the limit, with a pause between batches and named abort thresholds. Proof: a run on the disposable database at volume, and a second run that changes nothing.
- Switch reads. Reads move to the new structure, behind a flag or a release where possible. Proof: query statistics or telemetry show reads on the new structure.
- Validate. Counts, checksums and invariants agree between the structures. Proof: the verification queries and their output.
- Remove old structure. This is the contract step: its own A3, in a later release than the expand (SKILL.md, Contract step gate).

Operation patterns. Name the engine's method in the MG- record.

- Add a column. Nullable, or with a default the engine adds without rewriting the table. Add NOT NULL only after the backfill.
- Make a column NOT NULL. Backfill first, count the nulls, then add the constraint by the engine's low-lock method (unvalidated first, validated after) where it offers one.
- Rename a column or table. Never in place on a live store. Add, synchronize writes, backfill, switch reads, validate, remove in a later release.
- Change a type. A new column of the new type and the same sequence. A widening the engine does without a rewrite may be one step: say which engine and version.
- Drop a column, table, constraint or index. Contract step only.
- Split or merge tables. Expand and contract with dual write and a reconciliation query.
- Add a foreign key or unique constraint. Count existing violations first. Add it without blocking writes where the engine allows, and validate after.
- Add an index. Use the online or concurrent method on a large table. Show the plan that uses it and note the write cost.
- Change a view. Keep the old columns until every reader has moved. A view is a contract with its readers.
- Add a value to an enumerated type, or change a default. Compatible only if old readers tolerate the new value. Say how you know.
- Seed and reference data. Idempotent upsert by a natural key, never insert-only.

## 2. Migration safety

The seven analysis checks. Each is recorded in the MG- record, and each is UNKNOWN until it has its proof.

| Analysis | Check | Proof |
| --- | --- | --- |
| Execution time | Measured on representative data at volume, not on an empty table. An extrapolation states its reasoning | Timed run output, or UNKNOWN |
| Locking | The lock the engine takes for each statement is named. Lock and statement timeouts are set at or below the blocking budget | Run output and a lock observation on the disposable database |
| Data volume | Size and its source. Expected growth and its source | The MG- size field |
| Compatibility | Old code on new schema and new code on old. A second run is safe | Test output for each direction, and the second-run counts |
| Failure behavior | Transactional or not. If not, the state after a failure at each statement is known, and each statement has its own `started` and `result` entry | A forced-failure run on the disposable database |
| Recovery | The recovery class, rehearsed | The rehearsal output (section 7) |
| Observability | The operator can see progress and failure: batch counts, lag and errors are logged, with no personal data in the log | A redacted log excerpt |

Also: a migration is idempotent, or guarded so that a re-run cannot apply it twice. A generated migration is a draft to read and is never applied unread.

## 3. Access strategy, indexing and performance

- Each important foreign key has an index on the referencing column, or a stated reason for none. Proof: the index list set against the foreign-key list.
- Each business uniqueness rule is a unique constraint and not only application code. Proof: the constraint, and a test that a duplicate is rejected.
- Each filter and sort field of a high-frequency query is covered. Proof: the query pattern list with its source (Develop's storage needs, code search, redacted query logs) and a plan for each.
- Each new index names the query it serves, the plan before and after, and its write cost. An index with no query is left out of the change.
- A composite index puts equality columns before range columns. Proof: the plan.
- An unused index is dropped only as a contract step, with index usage statistics as the evidence.
- A plan on a tiny table is not evidence. Take plans at representative volume. On a shared target use EXPLAIN without ANALYZE. EXPLAIN ANALYZE runs the statement, so it runs only on a disposable database.
- A query change is a recommendation to Develop, as a routed item. Data writes no query code.
- Performance is recorded as a query-performance record ([templates/data-model-record.md](../templates/data-model-record.md)): the volume, the engine version, the plan and the timing before and after.
- Expected growth that needs partitioning or archival is a question for Architect, routed through the orchestrator.

## 4. Constraints

- The constraints the domain requires (not null, unique, check, foreign key, defaults) come from DATA_MODEL. A missing one goes to Architect, not into a migration on your own authority.
- Adding a constraint to existing data: count the violations first. Correcting the offending rows is a data correction. It is destructive when it overwrites, so it needs a D- and a recovery path.
- Removing a constraint is a contract step.
- Each constraint has a stable name that follows the project's convention. Proof: the schema file.
- Prove that each new constraint rejects a bad row, on the disposable database.

## 5. Sensitive data, masking, seed and test data

- Every new or changed field carries a data class (none, personal, sensitive, secret) from the owner, with its source. Your own guess is INFERRED, and you ask. Proof: the field table.
- A secret is named by location only, in every artifact.
- Synthetic first. Generate data at production volume with a fixed seed, so a run repeats.
- A masked production-derived set is an A3 step, and copying data out of production is A3 masked or not. It needs a D- naming the source, the destination environment, the masking method, a check that no raw values remain, and a deletion date. It stays classed as real data until the owner accepts the masking by a D-. Only then may Test and Verify use it, in E0 or E1 only.
- Mask where the data lives, so raw rows never reach the working machine.
- Accept a masked set only with a masking proof: the classification list, every sensitive column masked, a scan of the copy for classified patterns, the sample size and the result.
- Query logs and plans taken from production carry literals. Redact them before you store them.
- A seed or masking script never runs on production. It refuses any target not on a configured E0 or E1 host list, and it never takes a bare connection string. Its header names the guard and the test that shows the refusal.
- A purge or transformation script meant for production defaults to a dry run that prints the affected row counts. It needs an explicit flag and the A3 approval named in its MG- record.
- Fixtures built from your scripts belong to Test.

## 6. Retention

- A retention value is the owner's, with a source, and Scope supplies it. You implement it and never invent it.
- A purge is A3 for each occasion. A scheduled purge or retention job lands disabled until a standing allowance names its action, scope, limits, expiry and off switch.
- Archive before a purge. The archive stays inside the boundary of the data's class and carries its own retention date.
- A change to retention, or to the backup and restore path, is a change where data can be lost. That makes the DATA gate required at T1 and above.
- A retention or erasure duty that reaches backups is a legal interpretation. It goes to the owner, and you assert no compliance.

## 7. Backup and recovery proof

A backup is verified when its record holds all of these:

- the id, the time and the size;
- the row count or checksum, compared with the source;
- the location, and the retention date;
- a restore of that kind of backup, done into an isolated target, with the elapsed time noted against the owner's RTO and RPO.

An unrestored backup is UNKNOWN. It blocks any A3 data step unless the owner accepts the loss window by a D-. A backup of production data stays inside the production boundary. Restoring it anywhere else is a copy out of production.

Recovery classes, and the evidence each needs:

| Class | Evidence |
| --- | --- |
| Tested reverse | The reverse script was executed on a representative copy, and the integrity checks passed after it |
| Tested forward recovery | The forward-recovery procedure was rehearsed, with the state before and after |
| Restore from a tested backup | The restore was rehearsed, with the RPO and RTO stated and compared |
| None | The change is irreversible. It passes only by a rollback-acceptance D- that names the data at risk |

A reverse script that was never run is not a recovery path. A rollback is never assumed safe because a `DOWN` script exists. A rollback path is one of three things (risk-and-gates.md, section 15): a reverse script that was run, a forward-recovery procedure, or a verified backup restore. Each is rehearsed in E0 or E1 and accepted by a D-.

Rehearsal record: the command, the start and end times, the environment class, and the integrity check after it. DevSecOps provides the backup capability and access. You specify what you need from it.

## 8. Integrity checks

- Row counts per table before and after, with the expected difference stated in advance.
- Checksums or aggregates over key columns, on the same rows before and after.
- Constraint checks: no violations, and an orphan-row query on each foreign key that returns zero.
- Idempotence: a second run leaves the counts and checksums unchanged.
- Reconciliation between old and new structures while both are written.
- A sample comparison states its size. Evidence holds counts and redacted excerpts, never raw personal data.

## 9. Tool traps and action classes

| Class | Data actions |
| --- | --- |
| A0 | Read the schema, catalog views and statistics. EXPLAIN without ANALYZE. Read the migration ledger (ids and hashes, not row data). Only on a classified target, with the designated read-only credential |
| A1 | Write migration, schema, index, view, seed and masking files, and MIGRATION_PLAN, with a restore point |
| A2 | Apply, restore, or EXPLAIN ANALYZE on a disposable database made in this run. Record its name and remove it |
| A3, each occasion | Anything else that touches shared or production data: an apply, a backfill, a restore, a purge, a contract step, a masked copy, a backup or retention change. Any schema push or migrate reset outside E0 |

Traps that turn an A0 or A2 into an A3, or into a silent write:

- a schema generator's push or reset command applies or drops with no journal entry;
- an ORM option that syncs the schema at start-up;
- EXPLAIN ANALYZE runs the statement, and a modifying statement changes data;
- a cascade or force flag;
- count(*) over a large table on a shared target: take the size from catalog statistics;
- a default connection profile or a current context: pass the target explicitly;
- a restore over an existing database;
- a test suite pointed at a shared database;
- a tool command that baselines, resolves or marks a migration as applied: it edits the ledger and hides drift.

## 10. Target classification and drift

- Classify the target by the live-targets rule in risk-and-gates.md, section 10: host, port, database name, primary or replica, account. The highest class wins and unresolved is E3. Use only the designated read-only credential. A replica may lag, so say which one you read.
- Record the DB anchor: the migration tool's head id and, where cheap, a schema-only dump hash, with the date.
- Compare the target's ledger (ids and hashes) and schema fingerprint with the repository journal. A store behind the journal head, or a schema that differs from it, is CONFLICTING and stops the run. Raise a GP- item for the owner: which side prevails. Never repair it by editing the ledger or by re-running earlier migrations.
- Repeat the comparison just before any apply to a shared target.
