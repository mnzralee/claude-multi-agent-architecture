schema: 1
version: 1
status: draft

# Migration plan

MIGRATION_PLAN is a living artifact with one plan per database owner. Its status line moves from draft to proposed, then to `approved D-NNN YYYY-MM-DD` by the owner. Develop builds from an approved version only, and cites it as `MIGRATION_PLAN@N`. The project's own journal and migration files stay the tool's files. This document holds the decisions, the classifications and the procedures, and points to the code as `path@anchor`. It never copies the code.

Every line is filled or written as UNKNOWN. Every claim carries a status: DECIDED, OBSERVED, INFERRED, ASSUMED, UNKNOWN or CONFLICTING. Never write a secret, a connection string or personal data here. Name where it is. History lives in version control, and the `started` and `result` entries of an applied step live in the workflow record.

## Store and anchor

```
store:               name, engine and version, owner
migration tool:      name, journal path, schema files path
environments:        name | class E0 to E3 (resolved from configuration) | host and database (by name) | primary or replica
read-only credential: the designated one, by name and location
anchor per environment: migration head id | schema-only dump hash, or "not taken" | date | OBSERVED, command
drift:               none, or the GP- id and which side the owner decided prevails
file-number block:   the range reserved for this plan in the tool's own numbering (team mode), or "not used"
retired numbers:     any unused numbers in a reserved block
```

## Compatibility window and deploy order

```
app versions in service:   list, with the source. UNKNOWN counts as several
window:                    how long old and new versions share the store
deploy order:              migration job before application rollout, per phase. Goes to eng-devsecops for RELEASE_RUNBOOK
old-reader check:          the evidence that proves no old reader remains (telemetry on old-version traffic, or the last old release retired)
downtime budget:           from the architecture, or UNKNOWN
strategy owner:            eng-architect D- id, or "not recorded"
```

## MG- record

One record per intended schema change. It may span several migration files across releases. Phases are named, never numbered.

```
MG-NNN
summary:             one sentence
status:              planned | tested | applied (per environment, below) | contracted | abandoned
store and environments: as above
compatibility class: backward compatible | expand and contract | breaking | destructive
path:                lite | full, and why (embedded or file store, or about 100,000 rows or fewer with one writer, is lite)
data can be lost:    yes | no | UNKNOWN (UNKNOWN counts as yes), and why
data class:          none | personal | sensitive | secret, with the owner's source
table size:          rows and source: owner-supplied | probed (catalog statistics, date) | UNKNOWN, treated as large
growth:              expected, with source, or UNKNOWN
refs:                F- ids, AC- ids, D- ids
```

### Phases

One row per named phase: expand, backfill, switch, contract. A phase that does not apply says why.

```
phase | file and hash | release | transactional? (if not, one started and result pair per statement)
lock class | blocking budget (owner-set, else the limit) | lock and statement timeouts (at or below the budget)
duration at production volume (measured, on which data) | app versions and deploy order
reversal class | backup id and restore proof | verification queries | approving D-
```

### Backfill, where a phase rewrites existing values

```
batch size (within the limit) | pause between batches | replication lag limit
checkpoint (where it resumes) | idempotent: how shown | abort thresholds | who may abort
```

### Recovery

```
recovery class:      tested reverse | tested forward recovery | restore from tested backup | none
procedure:           the exact steps, or the path to the runbook section
rehearsal:           command, start and end time, environment class, integrity check after (OBSERVED)
if none:             the rollback-acceptance D- id and the data at risk
```

### Backup record

```
id | time | size | row count or checksum compared with the source | location | retention date
restore rehearsal:   isolated target, elapsed time, the owner's RTO and RPO and the comparison
status:              verified | UNKNOWN (an unrestored backup is UNKNOWN and blocks any A3 data step unless a D- accepts the loss window)
loss window accepted: D- id, or none
```

### Contract gate (for the contract phase only)

```
soak:                the owner's value, else one full release cycle plus 7 days
old structure reads and writes over the soak: counts from query statistics or telemetry (OBSERVED, source, period)
archived copy:       location and retention date, or "nothing removed holds data"
deployable versions still using it: none, with the source
approval:            its own A3 D- id, in a later release than the expand
```

### Applied lines

One line per environment and phase, added only after the `result` entry and a read-only check of the head and the integrity results.

```
environment | phase | started (plan hash, target, approving D-) | result | head id after | integrity checks (counts, checksums, constraints) | date
```

### Tested lines

```
where (disposable database, E0 or E1) | data used (synthetic at volume, or the masked-copy D-) | row count against production (within one order of magnitude) | timings and lock observed | old code on new schema, new on old | second run unchanged | date
```

## Data-protection notes and query-performance records

Held per store in [data-model-record.md](./data-model-record.md). Link the record here by path and anchor.

## Findings

RF- findings raised by this skill, in one section, blocking ones first. Each has its severity, evidence, impact and recommended action. A finding closes only by a fix or a D- acceptance.
