# Database Safety: Hardening Lessons

The always-loaded rule `.claude/rules/database-safety.md` defines the four layers (L1 engine guard, L2 least-privilege roles, L3 fail-closed test harness, L4 backups and restore drills) and the pre-flight checklist. This standard is the long form of the lessons a real deployment of those layers produced, read on demand before migration, provisioning, role or test-harness work. Every incident is anonymized and keeps its numbers.

Role and setting names below follow the rule's examples (`app_role`, `migrate_role`, `app.allow_destructive`). `[CUSTOMIZE: rename to match your conventions]`.

---

## 1. Engine guard (L1)

### 1.1 Verify the re-install hook exists; do not trust a sentence that says it does

The truncate guard must be re-installed after every migration that adds tables, or the new tables are unguarded. A rule can claim this happens automatically when it does not. A measured incident: a rule stated that a post-migrate deploy hook re-ran the installer. An audit found no such hook: only 3 of 113 migrations actually invoked the installer, about 20 others merely mentioned it in a comment addressed to a human, two table-adding migrations carried not even that, and the migration job ran the schema migration alone. The exposure window between a table-adding migration and the next installer call reached about three weeks.

A standard that claims protection it does not have is worse than one that admits the gap, because it stops people looking. So:

- Prove the re-install path by reading the migration job definition and by a from-zero acceptance run that adds a table, runs the installer, and shows a `TRUNCATE` on the new table refused.
- Make the installer a **fail-loud post-step of the migration job** (the job fails if the installer fails), with the migration role granted what it needs to run it.
- Any apply that bypasses the job (an ad-hoc SQL session, a local container) still owes the manual re-run. That checklist item is a step you perform, not a hook that catches you.
- Never re-run the whole guard-installing migration on a live database if it also recreates a database-wide trigger: recreating can reset the trigger's enablement mode (for example back from `ENABLE ALWAYS` to the default origin-only mode, which replica mode bypasses). Re-run only the installer function.
- State the guard's scope precisely. If the event trigger blocks only `DROP TABLE` and `DROP SCHEMA`, say that `DROP TYPE`, `DROP INDEX` and column drops are not guarded.

### 1.2 Where allowed and blocked operations are logged

An allowed destructive operation (escape hatch open) is written to an audit table. A blocked one cannot be: the guard aborts the transaction, and the abort rolls back any insert into a table, including the audit insert. So blocked operations go to the database server log (for example `RAISE LOG` in Postgres), and the server log is shipped to the log store `[CUSTOMIZE: log store]` to keep the blocked trail.

---

## 2. The escape hatch (L1)

### 2.1 What "application code" means

The rule says application code must never set the destructive-allowed setting. "Application code" means runtime services, workers and tests. A versioned, reviewed migration set applied inside a documented operator window is not application code. On an empty from-zero database the fresh-backup precondition is vacuous, since there is nothing to lose.

### 2.2 The second authorized form: a provisioning or deploy window

A session-local hatch works when an operator runs the statements. It does not work when a schema engine opens its own sessions (a from-zero provisioning run, or a deploy whose migration set contains a destructive statement). For those, the operator opens a **window** as a database or role default instead:

```sql
-- Preferred: scope the window to the connecting role (Postgres syntax; adapt to your engine)
ALTER ROLE migrate_role IN DATABASE app_db SET app.allow_destructive = 'on';
ALTER ROLE migrate_role IN DATABASE app_db SET app.destructive_reason = '<ticket>: window purpose';
-- the migration run happens here
ALTER ROLE migrate_role IN DATABASE app_db RESET app.allow_destructive;
ALTER ROLE migrate_role IN DATABASE app_db RESET app.destructive_reason;
```

- **Scope the window to the connecting role** whenever that role is known in advance: the migration role for a steady-state deploy, the bootstrap role for a from-zero run. The database-wide form (`ALTER DATABASE app_db SET ...`) is the fallback only, because on a live database it disarms L1 for every session, runtime workloads included, for the whole window.
- **The window is closed only when the closure check passes**, not when the RESET runs. Both legs:
  1. The settings catalog holds no destructive-allowed entries at all (in Postgres, `pg_db_role_setting`), queried **without** a filter on the database column, or a role-scoped leak stays invisible.
  2. A fresh session opened **as the scoped role** reads the setting as NULL (`current_setting('app.allow_destructive', true)`).
  A forgotten RESET is a permanently open database; the check, not the RESET, ends the window. Put both legs in the from-zero acceptance script `[CUSTOMIZE: path]`, with a mode that runs the chain without a window to prove the guard still stops it.
- An alternative that looks simpler and is wrong: exempting the migration role inside the guard. A from-zero chain runs as the bootstrap role, so the exemption cannot fire where it is needed, and it collapses L1 and L2 into one credential.

---

## 3. Roles (L2)

### 3.1 The bootstrap exception and ownership normalization

The first from-zero run of a database necessarily executes as the bootstrap superuser, because the early migrations are the ones that create the migration role and install event triggers (which need superuser). Exactly one run per database lifetime is exempt from "migrations run only as the migration role"; every later run reverts to it.

That run leaves early-chain objects owned by the bootstrap role (a measured rebuild: 34 tables and 35 enum types). Later DDL by the migration role against them fails on ownership, whatever the guard decides. So a **standing ownership-normalization step** runs immediately after every from-zero chain: a catalog-driven, idempotent script, run as the bootstrap role, that reassigns ownership to the migration role `[CUSTOMIZE: path]`.

### 3.2 The migration role has its own credential

The point of separating the DDL owner from runtime roles is defeated if the two share a password. A measured incident: the migration role shared the bootstrap superuser's password, and that password was printed in an instruction file every agent loaded and present in 19 tracked paths. The separation existed by role and not by key. Give the migration role its own credential, stored only in the secret store, never written down, and verify the split both ways: the new credential authenticates as the migration role, and the old one is refused.

A row can be right about its architecture and wrong about its keys; check the keys.

### 3.3 Measure what is connecting, not what the manifest says

When you audit which role each workload uses, measure inside the running process (the resolved connection string in the running container), not the deployment spec, because a manifest is a statement of intent. Two traps from one audit:

- A method that walked each container's explicit environment entries could not see workloads that receive all configuration through a blanket environment import, so it reported "no workload uses the superuser" while one did. A measurement method can be structurally blind to a class; name the class it cannot see.
- A gate that printed its documented exceptions directly beneath its PASS verdict was read as a pass, and the exception beside it was not read. A gate that discloses is only as good as the reader who reads the whole output.

### 3.4 Connection pooler authentication is verified by measurement, not by reading config

Pooler configuration is easy to misread, and a warm pooler can pass a test the mechanism would fail. A measured incident: a pooler appeared to authenticate roles absent from its user list through a lookup query. The inference was wrong: the pooler could not authenticate itself outbound with the hashed verifiers in its list, and the lookup had worked only on server connections opened before its last restart. The first restart broke two roles, and one service lost its database.

- **Test a new role after a deliberate pooler restart**, not against a warm pooler. Testing a warm pooler measures its cache, not its mechanism.
- Make the test discriminate: the right password authenticates as the expected role, and a wrong password is refused.
- Know how the pooler reloads its user list. If the list is mounted as a single file from a secret, a secret patch may not reach the running process, and a reload command re-reads the same bytes while reporting success: only a restart loads the new content. Never cite a clean reload as proof that a role was provisioned.
- A user-list entry usually overrides a lookup, and the file is consulted first, so a syntactically valid line with a wrong verifier breaks a role the lookup was serving; record that ordering where your pooler documents it.

---

## 4. The test harness (L3)

### 4.1 "One chokepoint" was aspirational: every destructive path calls the guard itself

A guard only protects the paths that call it. A measured audit: the shared reset helper was one of four destructive surfaces. A second test harness reproduced the original incident verbatim (replica mode, then `TRUNCATE ... CASCADE`); two services issued their own raw truncates; and a separate repository had a third harness with none of the four layers, whose configuration let an exported shell connection string win over the local file. All were then guarded.

- Every destructive path calls `assertEphemeralTestDatabase()` itself.
- **Being preceded by a call that happened to assert is not compliance.** That is call ordering, not structure: deleting one line elsewhere silently removes the protection. Two services passed for weeks this way while unguarded.
- The question is never "is the guard good" but "is there a path around it". A destructive path you add is unguarded until you call the guard yourself.

### 4.2 Put the guard outside any `try` that swallows errors

A guard inside a block whose `catch {}` discards errors has its refusal discarded silently, which is the worst possible place for a safety check. One service had exactly this shape. Call the guard before the `try`, or rethrow.

### 4.3 A second database mirrors the contract locally

A repository with its own database cannot import the shared test utilities. It mirrors the three-factor contract (loopback host, test-pattern name with a live denylist, harness-stamped marker such as `APP_TESTCONTAINER_DB=1`) locally, naming its own live database on its own denylist. Two implementations for two databases is correct; two implementations for one database is not.

### 4.4 What a testcontainer does and does not exercise

If the test harness provisions its schema with a schema push rather than by running migration SQL, the engine guard is never installed in testcontainers at all (there is nothing to bypass there). A CI job that replays the full migration chain from zero as the bootstrap role is stopped by L1 at the first guarded drop unless it opens a window (section 2.2) on its ephemeral replay database. Check what your CI replay job actually does; one was found failing at its first migration, before L1 was even installed, and had plausibly been red for months unwatched.

---

## 5. Credentials in connection strings

A password used inside a URL-form connection string (DSN) must be URL-safe. A password containing any of `: / @ ? # %` parses as a different DSN: a different user, host, port or database. A measured incident: one `/` in a generated password cost a service five days of silent downtime.

- Mint DSN credentials from a URL-safe alphabet, for example `openssl rand -base64 32 | tr '+/' '-_'` (and strip `=` padding if your parser objects).
- A check that every connection string in your secret store parses back to the intended user, host and database `[CUSTOMIZE: path to a DSN-safety check]`.
- **A password-in-environment probe cannot catch this** (for example `PGPASSWORD=... psql`): the environment never parses a URL, the application does. Verify end to end, from inside the consuming process, with the exact connection string it uses.

---

## Related

- `.claude/rules/database-safety.md` (the four layers and the pre-flight checklist)
- `.claude/rules/security-standards.md` (secrets, least privilege)
- `.claude/rules/production-grade-code.md` (fail loud, no silent fallbacks)
- `.claude/rules/testing-pyramid.md` (real testcontainers)
- `.claude/rules/depth-first-impact-analysis.md` (the migration apply path)
