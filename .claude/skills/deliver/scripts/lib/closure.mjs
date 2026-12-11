// The closure gate (references/integration-lane.md section 3). Each item reads a command result, a
// resolvable SHA or an existing file. Cheap commands are re-run here; heavy logs must carry the
// release SHA and EXIT=0; one heavy command, picked at random here, is re-run.
import { existsSync, readdirSync } from 'node:fs';
import { randomInt } from 'node:crypto';
import { join } from 'node:path';
import { git, parseTime, readJson, readText, run, submoduleRepos } from './common.mjs';
import { checkLog } from './evidence.mjs';
import { closureDefects, closedDefects, validateTimeline } from './timeline.mjs';
import { acceptedDefects, handoffDefects, validateRegister } from './contracts.mjs';
import { findingsDefects, lessonsDefects, readFindings } from './records.mjs';
import { staleDefects } from './stale.mjs';

const LOCKFILE_RE = /(^|\/)(package\.json|package-lock\.json|pnpm-lock\.yaml|yarn\.lock|go\.sum|Dockerfile[^/]*)$/;

function load(state, name) {
  const { value, defects } = readJson(join(state, name));
  if (defects.length > 0) throw new Error(defects[0]);
  return value;
}

function repoPath(ctx, name) {
  const repo = ctx.release.repos[name];
  if (!repo) throw new Error(`RELEASE.json names repo "${name}" with no entry under repos`);
  return { path: join(ctx.root, repo.path), sha: repo.sha, base: repo.base };
}

function itemTimeline(ctx) {
  const items = load(ctx.state, 'TIMELINE.json');
  const register = load(ctx.state, 'CONTRACTS.json');
  const repos = ctx.repos;
  return [...validateTimeline(items), ...closureDefects(items, repos), ...handoffDefects(items, register, repos)];
}

function itemContracts(ctx) {
  const register = load(ctx.state, 'CONTRACTS.json');
  return [...validateRegister(register), ...acceptedDefects(register)];
}

function headDefects(ctx) {
  return Object.keys(ctx.release.repos).flatMap((name) => {
    const repo = repoPath(ctx, name);
    const head = git(repo.path, ['rev-parse', 'HEAD']);
    return head.stdout === repo.sha ? [] : [`${name}: HEAD ${head.stdout || head.stderr} is not the release SHA ${repo.sha}`];
  });
}

function rerun(ctx, step) {
  const out = run(step.cmd, join(ctx.root, step.cwd));
  return out.code === 0 ? [] : [`re-run of "${step.cmd}" in ${step.cwd} exited ${out.code}`];
}

function itemTrophy(ctx) {
  const heavy = ctx.release.heavy || [];
  if (heavy.length === 0) return ['RELEASE.json lists no heavy suite (integration and end to end must run)'];
  const logs = heavy.flatMap((h) => checkLog(join(ctx.state, h.log), { sha: repoPath(ctx, h.repo).sha, cmd: h.cmd }));
  const picked = heavy[ctx.pick(heavy.length)];
  ctx.notes.push(`closure item 3 re-ran the heavy suite it picked: ${picked.cmd}`);
  return [...headDefects(ctx), ...(ctx.release.cheap || []).flatMap((c) => rerun(ctx, c)), ...logs, ...rerun(ctx, picked)];
}

// Item 4 is release-conditional for tier S only; any other tier must release to close.
function itemLive(ctx) {
  if (ctx.release.released === false) {
    const tier = load(ctx.state, 'PROGRAMME.json').tier;
    if (tier !== 'S') return [`RELEASE.json says released: false, which only tier S may close with (tier is ${tier})`];
    ctx.notes.push('closure item 4 not applicable: tier S closed without a release');
    return [];
  }
  const live = ctx.release.live || [];
  const gates = new Set(live.map((l) => l.gate));
  const missing = [1, 2, 3, 4, 5, 6].filter((g) => !gates.has(g)).map((g) => `live-testing-rigor.md Gate ${g} has no command and log`);
  const logs = live.flatMap((l) => checkLog(join(ctx.state, l.log), { sha: repoPath(ctx, l.repo).sha, cmd: l.cmd }));
  const images = (ctx.release.images || []).flatMap((img) => {
    const out = run(img.cmd, ctx.root);
    return out.code === 0 && out.stdout.includes(img.expect) ? [] : [`verify by content: "${img.cmd}" exited ${out.code} and printed "${out.stdout.trim()}", expected ${img.expect}`];
  });
  return [...missing, ...logs, ...images];
}

function itemDocs(ctx) {
  const defects = [];
  const released = parseTime(ctx.release.released_at);
  const last = git(ctx.root, ['log', '-1', '--format=%cI', '--', ctx.release.as_built || 'docs/as-built.md']);
  if (released === null) defects.push(`released_at "${ctx.release.released_at}" is not a UTC timestamp`);
  else if (!(Date.parse(last.stdout) > released)) defects.push(`as-built last committed ${last.stdout || 'never'}, not after the release at ${ctx.release.released_at}`);
  defects.push(...(ctx.release.docs || []).flatMap((d) => rerun(ctx, d)));
  return [...defects, ...staleDefects(ctx.root).defects];
}

function itemClosed(ctx) {
  const items = load(ctx.state, 'TIMELINE.json');
  const committed = ctx.release.committed || { paths: [] };
  const exists = committed.paths.flatMap((p) => (git(join(ctx.root, committed.repo || '.'), ['cat-file', '-e', `${committed.sha}:${p}`]).code === 0 ? [] : [`${p} is not committed at ${committed.sha}`]));
  return [...closedDefects(items), ...(committed.paths.length === 0 ? ['RELEASE.json committed.paths is empty: the closed ledger must be committed'] : exists)];
}

function itemLessons(ctx) {
  const text = readText(join(ctx.root, '.claude', 'skills', 'deliver', 'references', 'lessons.md'));
  return lessonsDefects(text, { since: ctx.release.programme_start, findingsRows: readFindings(join(ctx.state, 'FINDINGS.jsonl')).rows });
}

// a changed manifest, lockfile or base image needs a dependency report at the release SHA.
export function itemDeps(ctx) {
  return Object.keys(ctx.release.repos).flatMap((name) => {
    const repo = repoPath(ctx, name);
    const diff = git(repo.path, ['diff', '--name-only', `${repo.base}..${repo.sha}`]);
    if (diff.code !== 0) return [`${name}: cannot diff ${repo.base}..${repo.sha}: ${diff.stderr}`];
    if (!diff.stdout.split('\n').some((f) => LOCKFILE_RE.test(f))) return [];
    return checkLog(join(ctx.state, 'closure', `deps-${name}.log`), { sha: repo.sha, cmdIncludes: ['audit', 'trivy', 'osv-scanner'] });
  });
}

function itemLimitations(ctx) {
  const open = readFindings(join(ctx.state, 'FINDINGS.jsonl')).rows.filter((r) => r.status !== 'FIXED');
  const path = join(ctx.state, 'closure', 'LIMITATIONS.md');
  if (!existsSync(path)) return open.length === 0 ? [] : [`${path} is missing and ${open.length} finding(s) are not FIXED`];
  const text = readText(path);
  return open.filter((r) => !text.includes(r.id)).map((r) => `LIMITATIONS.md does not list open finding ${r.id}`);
}

function itemNoLeftovers(ctx) {
  const dir = join(ctx.state, 'worktrees');
  const left = existsSync(dir) ? readdirSync(dir) : [];
  return left.map((w) => `worktree left behind: ${join(dir, w)} (remove it with git worktree remove)`);
}

export const ITEMS = [
  ['1 every WP DONE with resolvable evidence, contracts handed over', itemTimeline],
  ['2 every contract ACCEPTED with its log', itemContracts],
  ['3 trophy at the release SHA', itemTrophy],
  ['4 live verification and verify by content', itemLive],
  ['5 every finding fixed or tracked', (ctx) => findingsDefects(join(ctx.state, 'FINDINGS.jsonl'))],
  ['6 docs, as-built, stale sweep', itemDocs],
  ['7 timeline closed and committed', itemClosed],
  ['8 lessons written', itemLessons],
  ['9 dependency gate', itemDeps],
  ['10 limitations visible', itemLimitations],
  ['11 no worktree left', itemNoLeftovers],
];

// The CLI passes the real root and submoduleRepos(); the self-test passes a temporary repository.
export function closeAll(state, { root, repos = submoduleRepos(), pick = randomInt }) {
  const ctx = { state, root, repos, notes: [], pick, release: load(state, 'RELEASE.json') };
  const results = ITEMS.map(([label, fn]) => {
    try {
      return { label, defects: fn(ctx) };
    } catch (error) {
      return { label, defects: [`could not evaluate: ${error instanceof Error ? error.message : String(error)}`] };
    }
  });
  return { results, notes: ctx.notes };
}
