---
paths:
  # [CUSTOMIZE: add the folders where your test harnesses, gate scripts and local stacks live]
  - "**/test-utils/**"
  - "**/*.integration.spec.ts"
  - "**/*.integration.test.ts"
  - "**/scripts/**/*.sh"
  - "**/docker-compose*.yml"
  - "**/compose*.yml"
---

# Container Instance Naming (test harnesses, check scripts, local stacks)

Companion to `container-image-naming.md`, which governs what an IMAGE is called. This rule governs
what a running CONTAINER is called, and how it is labeled and cleaned up.

## Why this exists

A measured incident: two containers named `bold_panini` and `admiring_sanderson` sat on a developer
machine for a day. Nobody could say from the name what they were, who created them, or whether they
were safe to delete; it took an `inspect` of their labels to learn they were the shared integration
Postgres and Redis, started with Testcontainers' `.withReuse()` and therefore never reaped. The
standard that followed: every container gets a descriptive name. Docker's generated
`adjective_surname` names are not allowed for anything this project starts.

## The name

```
<prefix>-<scope>-<suite>-<component>[-<suffix>]
```

`<prefix>` is `[CUSTOMIZE: project-slug]`, a short lowercase slug for this project. The examples
below use `myapp` in its place.

| Part | Meaning | Examples |
|---|---|---|
| `prefix` | the project | `myapp` |
| `scope` | why it exists | `itest` (integration test), `e2e`, `check` (a script gate), `dev` (local stack) |
| `suite` | the owner, as a slug | `shared` (the global integration setup), `orders-api`, `storage-uploads` |
| `component` | what runs inside | `postgres`, `redis`, `minio` |
| `suffix` | uniqueness, EPHEMERAL containers only | a short random token or `$$` |

Lowercase `a-z`, `0-9` and `-` only, at most 63 characters. Examples:
`myapp-itest-shared-postgres-16` (reusable), `myapp-itest-orders-api-redis-k3f9q2` (ephemeral),
`myapp-check-migrate-verify-48121` (a script gate).

A REUSABLE container has no random suffix, because reuse depends on a stable identity; carry the
major image version instead, so an image upgrade produces a new name rather than a collision.
An EPHEMERAL container must have one, because two suites or two sessions run in parallel.

## The labels

Use one label namespace, `[CUSTOMIZE: org.example]`. If your deployment manifests (Kubernetes or
Compose) already use a namespace, reuse it; do not invent a second one. The examples below write
`org.example` in its place.

| Label | Values |
|---|---|
| `org.example/purpose` | `integration-test`, `e2e-test`, `gate-check`, `local-dev` |
| `org.example/component` | `postgres`, `redis`, `minio`, ... |
| `org.example/owner` | the package or script that created it, for example `packages/orders-api` |
| `org.example/lifecycle` | `ephemeral` or `reusable` |
| `org.example/managed-by` | `testcontainers` or `script` |

With these, `docker ps -a --filter label=org.example/purpose=integration-test` answers "what is
ours and why" without guessing, and cleanup can target exactly our containers.

## The lifecycle

- **Ephemeral containers are always reaped**: by Testcontainers' Ryuk reaper, or by `--rm` plus an
  EXIT trap in a script. Never disable the reaper to make a run faster.
- **Reusable containers have a stable name and the setup owns their hygiene**: before starting, it
  removes a STOPPED container of the same name that carries `org.example/managed-by=testcontainers`,
  so a Docker restart neither leaves a corpse behind nor makes the next run fail on a name conflict.
- **One helper, one source of truth.** Names and labels come from a single shared helper in the test
  utilities, never hand-typed per spec. A guard test fails if a Testcontainers constructor in this
  repository is started without it. Give that guard a positive control: a fixture that starts a
  container without the helper must make it fail (`unresolved-references.md`).

## Checklist

- [ ] Every container this change starts has a `<prefix>-...` name from the shared helper.
- [ ] It carries the five labels in the project's namespace.
- [ ] Ephemeral ones are reaped; reusable ones are named without a random suffix and self-clean.
- [ ] `docker ps -a` after a full run shows no Docker-generated `adjective_surname` names.

## Related

- `.claude/rules/container-image-naming.md` (what the image is called and how it is tagged)
- `.claude/rules/database-safety.md` (integration tests run against an ephemeral container, never a live database)
- `.claude/rules/unresolved-references.md` (a guard needs a positive control)
