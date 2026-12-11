// Findings register, round results and the lessons ledger.
import { ID_RE, readJsonLines, showId } from './common.mjs';

export const SEVERITIES = ['BLOCKING', 'CRITICAL', 'MAJOR', 'MINOR'];
const STATUSES = ['OPEN', 'TRACKED', 'FIXED', 'REJECTED'];
const VERDICTS = ['CONFIRMED', 'HOLLOW', 'RED', 'COULD-NOT-RUN'];
// A stopped text prints only in a form deliver-round.js writes, its fixed 'brief set not DONE' included
//; any other prints by length only.
const STOPPED = /^((Fix|Verify|Review|Contract|Critique|Closing) did not finish: [A-Za-z0-9_., :-]+|brief set not DONE)$/;
const LESSON_FIELDS = ['date', 'lanes', 'source', 'mistake', 'cause', 'rule', 'detector', 'escalation'];
// Every REVIEW-shaped key of a round result; the critic blocks and asks for evidence as the review does,
// and so does the closing batch's one bounded review (I-2a). Each is read through `at`, never as result[key].
const REVIEW_KEYS = ['review', 'security', 'critic', 'closing.review'];
// The round's verify and the closing batch's and touch's (I-2a): each judged per item as the round's is.
const VERIFY_KEYS = ['verify', 'closing.verify', 'touch.verify'];
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const at = (result, key) => key.split('.').reduce((v, k) => (isObject(v) ? v[k] : undefined), result);
// verify and review are always required; closing.<x> and touch.<x> are required once their batch is present.
const isRequired = (result, key) => key === 'verify' || key === 'review' || (key.includes('.') && isObject(at(result, key.split('.')[0])));
const lengthOf = (v) => (typeof v === 'string' ? v.length : 0);

// a row's severity and status are agent-written, so a bad one is named by its field only.
function findingRowDefects(row) {
  const where = `finding ${row.id ? showId(row.id) : '(no id)'}`;
  const defects = [];
  if (!row.id) defects.push(`${where}: no id`);
  if (!SEVERITIES.includes(row.severity)) defects.push(`${where}: severity is not one of ${SEVERITIES.join(', ')}`);
  if (!STATUSES.includes(row.status)) defects.push(`${where}: status is not one of ${STATUSES.join(', ')}`);
  for (const key of ['owner', 'where', 'evidence', 'issue', 'fix']) if (!row[key]) defects.push(`${where}: ${key} is empty`);
  if (['BLOCKING', 'CRITICAL'].includes(row.severity) && row.status !== 'FIXED') defects.push(`${where}: ${row.severity} is ${STATUSES.includes(row.status) ? row.status : 'not a known status'}, not FIXED`);
  if (row.status === 'FIXED' && !row.fixed_by) defects.push(`${where}: FIXED with no fixed_by commit or path`);
  return defects;
}

export function readFindings(path) {
  return readJsonLines(path);
}

export function findingsDefects(path) {
  const { rows, defects } = readFindings(path);
  return [...defects, ...rows.flatMap(findingRowDefects)];
}

function reviewDefects(review, label) {
  if (review === undefined || review === null) return [];
  const defects = [];
  const counted = review.findings.filter((f) => ['BLOCKING', 'CRITICAL'].includes(f.severity)).length;
  if (review.blocking_or_critical !== counted) defects.push(`${label}: blocking_or_critical ${review.blocking_or_critical} disagrees with ${counted} BLOCKING or CRITICAL findings listed`);
  if (counted > 0) defects.push(`${label}: ${counted} BLOCKING or CRITICAL finding(s) open`);
  review.findings.forEach((f, i) => {
    const missing = ['severity', 'where', 'evidence', 'issue', 'fix'].filter((k) => !f[k]);
    if (missing.length > 0) defects.push(`${label}: findings[${i}] (${ticketOf(f.ticket)}) lacks ${missing.join(', ')} (inadmissible)`);
  });
  return defects;
}

// a ticket prints only inside the id class; any other is named by its length.
function ticketOf(ticket) {
  if (typeof ticket !== 'string' || ticket === '') return 'no ticket';
  return ID_RE.test(ticket) ? `ticket ${ticket}` : `a ticket of ${ticket.length} characters`;
}

// an unanswered request is named by its place and length; the command text is agent-written.
function evidenceRequestDefects(result, answers) {
  const requests = (key) => at(result, key).findings.flatMap((f, i) => (Array.isArray(f.evidence_request) ? f.evidence_request : [])
    .map((cmd, j) => ({ cmd, at: `${key}.findings[${i}].evidence_request[${j}]` })));
  const answered = (cmd) => answers.some((a) => isObject(a) && a.command === cmd && typeof a.exit === 'number');
  return REVIEW_KEYS.filter((key) => isObject(at(result, key))).flatMap(requests).filter(({ cmd }) => !answered(cmd))
    .map(({ cmd, at }) => `${at} (${lengthOf(cmd)} characters) is not answered by the verifier`);
}

function reviewShapeDefects(result, key) {
  const review = at(result, key);
  if (review === undefined || review === null) return isRequired(result, key) ? [`result.json: ${key} is missing`] : [];
  const defects = Number.isInteger(review.blocking_or_critical) ? [] : [`result.json: ${key}.blocking_or_critical is missing or not an integer`];
  if (!Array.isArray(review.findings)) return [...defects, `result.json: ${key}.findings is missing or not an array`];
  return [...defects, ...review.findings.flatMap((f, i) => (isObject(f) ? [] : [`result.json: ${key}.findings[${i}] is not an object`]))];
}

function verifyShapeDefects(result, key) {
  const verify = at(result, key);
  if (!isObject(verify)) return isRequired(result, key) ? [`result.json: ${key} is missing (verify returned nothing)`] : [];
  if (!Array.isArray(verify.per_item)) return [`result.json: ${key}.per_item is missing or not an array`];
  return verify.per_item.flatMap((x, i) => (isObject(x) && typeof x.item === 'string' && typeof x.verdict === 'string' ? [] : [`result.json: ${key}.per_item[${i}] lacks an item or a verdict`]));
}

// Named shape defects in place of a TypeError: verify and review are required, security and critic are
// optional, a closing batch or touch present carries its verify and review, and any present REVIEW carries an
// integer blocking_or_critical and a findings array.
function shapeDefects(result, answers) {
  const defects = Array.isArray(answers) ? [] : ['evidence.json is not an array'];
  return [...defects, ...VERIFY_KEYS.flatMap((key) => verifyShapeDefects(result, key)), ...REVIEW_KEYS.flatMap((key) => reviewShapeDefects(result, key))];
}

// Stopping rule items 3 and 7 (references/round.md section 1): a result that owes a next scoped round, or whose lane
// reopens, is not releasable, whatever else it holds.
function owedRoundDefects(result) {
  const count = (v) => (Array.isArray(v.findings) ? v.findings.length : 0);
  return [
    ...(isObject(result.next) ? [`round owes a next scoped round (stopping rule item 3): ${count(result.next)} finding(s)`] : []),
    ...(isObject(result.reopen) ? [`lane reopens with a scoped round (stopping rule item 7): ${count(result.reopen)} finding(s)`] : []),
  ];
}

function openItemDefects(result, trackedItems) {
  const verdictOf = (x) => (VERDICTS.includes(x.verdict) ? x.verdict : 'an unknown verdict');
  return VERIFY_KEYS.flatMap((key) => (isObject(at(result, key)) ? at(result, key).per_item.map((x, i) => ({ x, i, key })) : []))
    .filter(({ x }) => x.verdict !== 'CONFIRMED' && !trackedItems.has(x.item))
    .map(({ x, i, key }) => `${key} per_item[${i}] (${x.item.length} characters) is ${verdictOf(x)} and has no FINDINGS.jsonl row of this round naming it`);
}

// result: the workflow's returned object saved as <round>/result.json, its verify inline { per_item } (ledger.mjs
// round reads a deliver-round pointer's per_item from its return file first); answers: <round>/evidence.json.
export function roundDefects(result, answers, trackedItems) {
  if (!isObject(result)) return ['result.json is not a JSON object'];
  if (result.stopped) return [STOPPED.test(result.stopped) ? `round stopped: ${result.stopped}` : `round stopped: a stopped text of ${lengthOf(result.stopped)} characters`];
  const owed = owedRoundDefects(result);
  const shape = shapeDefects(result, answers);
  if (shape.length > 0) return [...owed, ...shape];
  const defects = [...owed, ...REVIEW_KEYS.flatMap((key) => reviewDefects(at(result, key), key)), ...openItemDefects(result, trackedItems)];
  return [...defects, ...evidenceRequestDefects(result, answers)];
}

export function parseLessons(text) {
  const entries = [];
  let current = null;
  for (const line of text.split('\n')) {
    const head = /^### (L-\d{3}) (.+)$/.exec(line);
    if (head) { current = { id: head[1], name: head[2], fields: {} }; entries.push(current); continue; }
    const field = current && /^- ([a-z]+): (.+)$/.exec(line);
    if (field) current.fields[field[1]] = field[2].trim();
  }
  return entries;
}

function lessonDefects(entry, seen) {
  const defects = [];
  if (seen.has(entry.id)) defects.push(`${entry.id}: duplicate id`);
  seen.add(entry.id);
  for (const key of LESSON_FIELDS) if (!entry.fields[key]) defects.push(`${entry.id}: field "${key}" is missing or empty`);
  // A bad date or escalation prints by its length only (the no-echo rule).
  if (entry.fields.date && !/^\d{4}-\d{2}-\d{2}$/.test(entry.fields.date)) defects.push(`${entry.id}: date (${entry.fields.date.length} characters) is not YYYY-MM-DD`);
  if (entry.fields.escalation && !/^(none|preflight|gate)\b/.test(entry.fields.escalation)) defects.push(`${entry.id}: escalation (${entry.fields.escalation.length} characters) is not none, preflight or gate`);
  if (entry.fields.detector && !/`[^`]+`/.test(entry.fields.detector)) defects.push(`${entry.id}: detector names no command in backticks`);
  return defects;
}

// A programme that filed a finding of class "process" since `since` must have written a lesson since then.
export function lessonsDefects(text, { since, findingsRows }) {
  const entries = parseLessons(text);
  if (entries.length === 0) return ['no "### L-nnn" entries found'];
  const seen = new Set();
  const defects = entries.flatMap((e) => lessonDefects(e, seen));
  if (since && findingsRows) {
    const process = findingsRows.filter((r) => r.class === 'process' && (r.date || '') >= since);
    const fresh = entries.filter((e) => (e.fields.date || '') >= since);
    if (process.length > 0 && fresh.length === 0) defects.push(`${process.length} process finding(s) since ${since} and no lesson dated since then`);
  }
  return defects;
}

// L-006 detector: a ruling that lists items must quote the owner after the last numbered item.
export function rulingDefects(text, label) {
  const lines = text.split('\n');
  const lastItem = lines.reduce((at, line, i) => (/^\s*\d+\.\s+\S/.test(line) ? i : at), -1);
  if (lastItem < 0) return [`${label}: no numbered list of the items approved`];
  const quoted = lines.slice(lastItem + 1).some((line) => /^> ".+"\s*$/.test(line));
  return quoted ? [] : [`${label}: no quoted owner line ("> \\"...\\"") after the last numbered item`];
}
