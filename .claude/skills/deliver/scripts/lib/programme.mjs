// PROGRAMME.json gate set per tier (references/spine.md section 4), owner approvals (APPROVALS.md, spine.md
// section 7) and the computed minimum tier from the planned paths.
import { globToRegExp, UsageError } from './common.mjs';

export const TIER_ORDER = ['S', 'F', 'P', 'I', 'M'];
const COMMON = ['prompt-writer', 'tdd-red-first', 'revert-proof', 'verifier', 'adversarial-review',
  'trophy-static', 'trophy-unit', 'trophy-integration', 'trophy-e2e', 'integration-acceptance',
  'dependency', 'timeline', 'closure', 'lessons'];
export const REQUIRED_GATES = {
  S: COMMON,
  F: [...COMMON, 'serb'],
  P: [...COMMON, 'serb', 'security-review-auth-data'],
  I: [...COMMON, 'serb', 'security-review-auth-data', 'infra-review', 'release-blast-radius'],
  M: [...COMMON, 'serb', 'security-review', 'review-l2', 'mutation-money-paths', 'release-blast-radius'],
};

// One approval per entry: a heading, a subject line, then the owner's words on a quoted line.
export function parseApprovals(text) {
  const entries = [];
  let current = null;
  for (const line of text.split('\n')) {
    const head = /^### (A-\d+) (\S+)/.exec(line);
    if (head) { current = { id: head[1], at: head[2], subject: '', quotes: [] }; entries.push(current); continue; }
    if (!current) continue;
    const subject = /^- subject: (.+)$/.exec(line);
    if (subject) current.subject = subject[1].trim();
    if (/^> ".+"\s*$/.test(line)) current.quotes.push(line);
  }
  return entries;
}

export function approvalFor(entries, subject) {
  return entries.find((e) => e.subject === subject && e.quotes.length > 0) || null;
}

function needsSerbApproval(programme) {
  return programme.tier !== 'S' || programme.plan_mode === true;
}

export function configDefects(programme, approvalsText) {
  if (!programme || !TIER_ORDER.includes(programme.tier)) return [`PROGRAMME.json tier "${programme && programme.tier}" is not one of ${TIER_ORDER.join(', ')}`];
  if (!Array.isArray(programme.gates)) return ['PROGRAMME.json has no gates array'];
  const required = [...REQUIRED_GATES[programme.tier], ...(programme.tier === 'S' && programme.plan_mode === true ? ['serb'] : [])];
  const defects = required.filter((g) => !programme.gates.includes(g)).map((g) => `tier ${programme.tier} requires gate "${g}", which PROGRAMME.json leaves out`);
  if (!needsSerbApproval(programme)) return defects;
  if (typeof programme.plan_sha !== 'string' || programme.plan_sha === '') return [...defects, 'plan_sha is empty: the approved plan must be named by its SHA'];
  const entry = approvalFor(parseApprovals(approvalsText), `plan ${programme.plan_sha}`);
  if (!entry) defects.push(`APPROVALS.md has no entry with "- subject: plan ${programme.plan_sha}" and a quoted owner line`);
  return defects;
}

// Paths that set a minimum tier. A project adds its own in PROGRAMME.json `tier_paths`: { "money": [globs],
// "infra": [globs], "services": "<glob with one * for the service name>" }. [CUSTOMIZE: your money, auth and
// infrastructure paths; the defaults below only know schema, migrations, images and common manifest folders.]
export const DEFAULT_INFRA_GLOBS = ['**/schema.prisma', '**/migrations/**', '**/Dockerfile*', 'Dockerfile*', 'k8s/**', '**/k8s/**', 'helm/**', '**/helm/**', 'terraform/**', '**/terraform/**', 'infra/**'];
export const DEFAULT_SERVICE_GLOB = 'apps/*/**';

function globsOf(value, name) {
  if (value === undefined) return [];
  if (!Array.isArray(value) || !value.every((g) => typeof g === 'string' && g !== '')) throw new UsageError(`PROGRAMME.json tier_paths.${name} must be an array of non-empty glob strings`);
  return value;
}

// The tier policy of a programme: its money and infrastructure globs and its service pattern.
export function tierPolicy(programme) {
  const paths = programme && programme.tier_paths !== undefined ? programme.tier_paths : {};
  if (paths === null || typeof paths !== 'object' || Array.isArray(paths)) throw new UsageError('PROGRAMME.json tier_paths must be an object');
  const services = paths.services === undefined ? DEFAULT_SERVICE_GLOB : paths.services;
  if (typeof services !== 'string' || (services.match(/\*/g) || []).length < 1) throw new UsageError('PROGRAMME.json tier_paths.services must be a glob string whose first * is the service name');
  return { money: globsOf(paths.money, 'money').map(globToRegExp), infra: [...DEFAULT_INFRA_GLOBS, ...globsOf(paths.infra, 'infra')].map(globToRegExp), services };
}

// The service a path belongs to: the segment the first * of the services glob matches, or null.
function serviceOf(path, glob) {
  const star = glob.indexOf('*');
  const prefix = glob.slice(0, star);
  if (!path.startsWith(prefix)) return null;
  const name = path.slice(prefix.length).split('/')[0];
  return name !== '' && path.length > prefix.length + name.length ? name : null;
}

function pathTier(path, policy) {
  if (policy.money.some((re) => re.test(path))) return { tier: 'M', why: `${path} is on a money or auth path` };
  if (policy.infra.some((re) => re.test(path))) return { tier: 'I', why: `${path} is schema, migration, image or manifest` };
  return { tier: 'S', why: '' };
}

export function minimumTier(plan, policy) {
  const paths = plan.lanes.flatMap((lane) => lane.files);
  const services = new Set(paths.map((p) => serviceOf(p, policy.services)).filter(Boolean));
  let best = { tier: plan.lanes.length > 1 || services.size >= 3 ? 'P' : 'S', why: `${plan.lanes.length} lane(s), ${services.size} service(s)` };
  for (const path of paths) {
    const t = pathTier(path, policy);
    if (TIER_ORDER.indexOf(t.tier) > TIER_ORDER.indexOf(best.tier)) best = t;
  }
  return best;
}
