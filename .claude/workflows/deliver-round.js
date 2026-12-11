export const meta = {
  name: 'deliver-round',
  description: 'Canonical build round, contract first: mode contract (a designer or the integration lead writes the round contract and a critic attacks it), mode build (a prompt-writer brief set from the reviewed contract, builder seats per lane that stop the line on any seat not DONE, then verify, a scoped review and critic, then next or one closing batch with its touch seat) or mode continue; every write-capable stage returns a digest and the path of its full return file',
  phases: [{ title: 'Contract' }, { title: 'Critique' }, { title: 'Brief' }, { title: 'Build' }, { title: 'Verify' }, { title: 'Review' }, { title: 'Closing' }],
}

// Contract (references/round.md section 4): C1 returns folder and 2,000-character digests, C2 uncapped
// return shapes, C3 stop the line. Only seats (3), lanes (3) and questions (5) carry an array cap.
// Every run has its own returns_dir, never one of an earlier run (I-1); a verify that is not DONE stops the round before Review (I-3).
// The containment checks are lexical: the workflow runtime has no file system, so findings-append compares real paths.
// The round starts from a reviewed contract (mode contract), builders run per lane, the review is scoped and follows
// the change into what it reaches (stopping rule item 8); a finding at MAJOR or above returns next (item 3),
// otherwise one closing batch runs and its review reopens the lane or leaves MINORs to one touch seat (item 7). The canonical
// text is .claude/skills/deliver/references/round.md section 1, where the stopping rule items are numbered.
const DIGEST_MAX = 2000
// Seats are asked for a margin under the cap: a measured incident, a seat asked for "at most 2,000" returned 2,001 five times.
const DIGEST_ASK = 1800
const MAX_LANES = 3
const ID_RE = /^[A-Za-z0-9_.-]+$/
const PATH_RE = /^\/[A-Za-z0-9_.\/-]+$/
const DOT_OR_EMPTY_SEGMENT = /\/\/|\/\.\.?(\/|$)/
const PATH_RULE = 'must be an absolute path of letters, digits, dot, dash, underscore and slash, with no trailing slash and no ".", ".." or empty segment'
// A lane file is an exact path, repo-relative or absolute. The class holds the Next.js route characters ( ) [ ] and no space or shell character.
const FILE_RE = /^[A-Za-z0-9_.@()\[\]+\/-]+$/
const FILE_BAD_SEGMENT = /(^|\/)\.\.?(\/|$)|\/\/|\/$/
// [CUSTOMIZE: the file names that hold secrets in your project.]
const SECRET_FILE = /(^|\/)(\.env[^\/]*|[^\/]*credentials[^\/]*)$/i
const SHA_RE = /^[0-9a-f]{7,40}$/
const MODES = ['contract', 'build', 'continue']
const RAISED = ['BLOCKING', 'CRITICAL', 'MAJOR']
// Agent types whose frontmatter tools line (.claude/agents/<type>.md) holds neither Write nor Bash: they cannot write a
// return file. deliver-round.test.mjs check p1 derives this set from every agent file and fails when the two differ.
// [CUSTOMIZE: when you add an agent or change its tools, update this list; check p1 tells you when it drifts.]
const READ_ONLY_TYPES = ['architect', 'code-quality-auditor', 'librarian', 'prompt-writer', 'researcher', 'reviewer', 'security', 'supervisor']
// The two tables below hold the tier of each agent's frontmatter `model:` line; deliver-round.test.mjs check k9 derives both
// from the files. A contract seat writes a file, so it needs Bash or Write: the uiux-designer for a round that changes a
// user-facing screen, the integration-lead for any other round (gate, script, harness or service). The adopt catalog reads
// these keys as agents this workflow dispatches. [CUSTOMIZE: your contract seat agent types and their frontmatter models.]
const CONTRACT_MODELS = { // adopt-scan: dispatch-keys
  'uiux-designer': 'opus',
  'integration-lead': 'opus',
}
// [CUSTOMIZE: your builder (writer) agent types and their frontmatter models.]
const BUILDER_MODELS = {
  'backend-impl': 'sonnet',
  'cqrs-specialist': 'sonnet',
  'db-specialist': 'sonnet',
  'docker-deploy': 'sonnet',
  'frontend-impl': 'sonnet',
  'infra-impl': 'sonnet',
}
const STR = { type: 'string' }
const LIST = { type: 'array', items: STR }
const SET = {
  type: 'object',
  properties: {
    status: { type: 'string', enum: ['DONE', 'PAUSE'] },
    pre: STR,
    seats: { type: 'array', minItems: 1, maxItems: MAX_LANES, items: { type: 'object', properties: {
      id: STR, agent_type: STR,
      model: { type: 'string', enum: ['opus', 'sonnet'] }, effort: { type: 'string', enum: ['high', 'xhigh'] },
      files: LIST, tail: STR },
      required: ['id', 'agent_type', 'model', 'effort', 'files', 'tail'] } },
    verify_tail: STR,
    review_tail: STR,
    critic_tail: STR,
    premise_failures: LIST,
    questions: { type: 'array', maxItems: 5, items: STR },
  },
  required: ['status', 'pre', 'seats', 'verify_tail', 'review_tail', 'critic_tail', 'premise_failures', 'questions'],
}
const POINTER = { type: 'object', properties: {
  status: { type: 'string', enum: ['DONE', 'FAILED', 'PAUSE'] },
  digest: { type: 'string', maxLength: DIGEST_MAX },
  return_path: STR },
  required: ['status', 'digest', 'return_path'] }
// A closing or touch seat also returns how many items its file holds in paused_items: the script has no file system, so the count is
// what lets it refuse a round that would pass with an item dropped (stopping rule item 1).
const LANE_POINTER = { type: 'object', properties: { ...POINTER.properties, paused_count: { type: 'integer', minimum: 0 } },
  required: [...POINTER.required, 'paused_count'] }
const CONTRACT_POINTER = { type: 'object', properties: {
  status: { type: 'string', enum: ['DONE', 'PAUSE'] },
  digest: { type: 'string', maxLength: DIGEST_MAX },
  contract_path: STR,
  lanes: { type: 'array', maxItems: MAX_LANES, items: { type: 'object', properties: { id: STR, agent_type: STR, files: LIST }, required: ['id', 'agent_type', 'files'] } },
  questions: { type: 'array', maxItems: 5, items: STR } },
  required: ['status', 'digest', 'contract_path', 'lanes', 'questions'] }
const REVIEW = { type: 'object', properties: {
  blocking_or_critical: { type: 'integer' },
  findings: { type: 'array', items: { type: 'object', properties: {
    severity: { type: 'string', enum: ['BLOCKING', 'CRITICAL', 'MAJOR', 'MINOR'] }, ticket: STR, where: STR,
    evidence: STR, issue: STR, fix: STR, evidence_request: LIST,
    class: { type: 'integer', enum: [1, 2, 3, 4, 5] }, pre_existing: { type: 'boolean' } },
    required: ['severity', 'ticket', 'where', 'evidence', 'issue', 'fix', 'class', 'pre_existing'] } } },
  required: ['blocking_or_critical', 'findings'] }
const CRITIC = { ...REVIEW, properties: { ...REVIEW.properties, attack_list: LIST }, required: [...REVIEW.required, 'attack_list'] }
const SHAPES = {
  fix: '{ status: DONE|FAILED|PAUSE, commits: [{sha, subject}], summary_lines: [string], findings: [string], out_of_list_files: [string], paused_items: [{item, reason}] }',
  verify: '{ per_item: [{item, verdict: CONFIRMED|HOLLOW|RED|COULD-NOT-RUN, note}], summary_lines: [string], findings: [string], paused_items: [{item, reason}] }',
}
const FINDING_FORM = ' A finding string is one line: <SEVERITY> <where> <text>, or <SEVERITY> <where> (anchor: "<anchor>") <text>. SEVERITY is one of BLOCKING, CRITICAL, MAJOR, MINOR.' +
  ' <where> is <path>:<n>, <path>:<n>-<m>, <path>:0 (the whole file) or commit:<sha> (a sha of 7 to 40 lowercase hex digits).' +
  ' The anchor is optional; when present it is non-empty, on one line, writes a double quote as \\" and a backslash as \\\\, and appears on the cited lines.'
const ATTACK_LIST = '\n\nATTACK LIST RECORD (C2). Besides blocking_or_critical and findings, return attack_list: one line for every item of the attack list in section 3 of' +
  ' .claude/skills/deliver/references/serb.md, in its order, written "<n> <name>: <tickets of its findings, or no finding>". It is uncapped, and it is a record, not a finding: never repeat it as a finding.'
const CONTRACT_ATTACKS = ' Run these seven attacks in order, each against the code and the files the contract names, with file:line evidence and never opinion: 1 premise (a defect, file or behavior it asserts that does not exist),' +
  ' 2 duplication (an existing helper, type or constant it would re-create), 3 hollow check (a test or gate that would still pass with the change reverted), 4 data shape (the pasted route and model shapes against the code),' +
  ' 5 copy (the project terminology and its catalogued translation keys), 6 scope (anything beyond the task or outside the lanes),' +
  ' 7 derive (recompute every expected output the contract asserts, each count, exit code and printed line, by walking the mechanism it specifies over its own inputs at the pins, every planted case through every check;' +
  ' a value that mechanism cannot produce, or one copied from another tool or an earlier version without re-derivation, is a finding: CRITICAL when it would flip a gate verdict, a correct build read red or a broken one green, MAJOR otherwise;' +
  ' an output that depends on runtime behavior the contract may not run (module loading and caching, object identity across imports, a live response) and is asserted rather than written as a question is a finding too, rated the same way).' +
  ' Return blocking_or_critical, findings and attack_list: one line per attack, in this order, written "<n> <name>: <tickets of its findings, or no finding>"; it is a record, not a finding.'
const PAUSE_SENTENCE = 'A question the contract does not answer is PAUSE with the question, never a choice.'

const isText = (v) => typeof v === 'string' && v.length > 0
const isName = (v) => isText(v) && ID_RE.test(v)
const isMap = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
const isAbsPath = (v) => isText(v) && PATH_RE.test(v) && !v.endsWith('/') && !DOT_OR_EMPTY_SEGMENT.test(v)
const isLaneFile = (v) => isText(v) && FILE_RE.test(v) && !FILE_BAD_SEGMENT.test(v) && !SECRET_FILE.test(v)
const laneOk = (l) => isMap(l) && isName(l.id) && isText(l.agent_type) && Array.isArray(l.files) && l.files.length > 0 && l.files.every(isLaneFile)
const seatOk = (s) => isMap(s) && isName(s.id) && isText(s.agent_type) && isText(s.model) && isText(s.effort)
const within = (path, dir) => path === dir || path.startsWith(dir + '/')
const known = (table, key) => Object.keys(table).includes(key)
const laneFor = (lanes, id) => lanes.find((l) => l.id === id)
// a value a caller or an agent can shape prints only in the id class, otherwise by its length.
const shown = (v) => (isName(v) ? v : 'a value of ' + String(v).length + ' characters')

function refuse(name, what) {
  throw new Error('deliver-round: args.' + name + ' ' + what)
}

function need(name, ok, what) {
  if (!ok) refuse(name, what)
}

function seatDefects(seats) {
  const ids = seats.map((s) => s.id)
  const repeated = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))]
  const readOnly = seats.filter((s) => READ_ONLY_TYPES.includes(s.agent_type))
  const outside = seats.filter((s) => !READ_ONLY_TYPES.includes(s.agent_type) && !args.seat_types.includes(s.agent_type))
  return [
    ...(repeated.length > 0 ? ['seat ids are repeated: ' + repeated.join(', ')] : []),
    ...readOnly.map((s) => 'seat "' + s.id + '" has agent_type "' + s.agent_type + '", which holds neither Write nor Bash and cannot write its return file'),
    ...outside.map((s) => 'seat "' + s.id + '" has agent_type ' + shown(s.agent_type) + ', which is not in args.seat_types'),
  ]
}

function laneClaims(lanes) {
  const owner = new Map()
  for (const l of lanes) {
    for (const f of l.files) {
      const other = owner.get(f)
      if (other === l.id) refuse('lanes', 'lane "' + l.id + '" lists ' + f + ' twice')
      if (other !== undefined) refuse('lanes', 'lanes "' + other + '" and "' + l.id + '" both claim ' + f + '; a shared file belongs to one lane only')
      owner.set(f, l.id)
    }
  }
}

function checkLanes(a) {
  need('lanes', Array.isArray(a.lanes) && a.lanes.length >= 1 && a.lanes.length <= MAX_LANES && a.lanes.every(laneOk),
    'must list 1 to ' + MAX_LANES + ' lanes as { id, agent_type, files: [path] }; a file is an exact repo-relative or absolute path with no space, no shell character, no ".." or empty segment, and is never an .env file or a credentials file')
  const ids = a.lanes.map((l) => l.id)
  need('lanes', new Set(ids).size === ids.length, 'ids must be unique')
  const unfit = a.lanes.filter((l) => !known(BUILDER_MODELS, l.agent_type) || !a.seat_types.includes(l.agent_type))
  need('lanes', unfit.length === 0, 'lanes ' + unfit.map((l) => l.id).join(', ') + ' have an agent_type that is not a builder type (' + Object.keys(BUILDER_MODELS).join(', ') + ') listed in args.seat_types')
  laneClaims(a.lanes)
}

function checkBuildArgs(a) {
  need('sensitive', typeof a.sensitive === 'boolean', 'is required in build and continue modes: true when the files touch login, keys, money, permissions or personal data')
  need('contract', isAbsPath(a.contract), PATH_RULE + ' in build and continue modes')
  need('returns_dir', isAbsPath(a.returns_dir), PATH_RULE)
  need('seat_types', Array.isArray(a.seat_types) && a.seat_types.length > 0 && a.seat_types.every(isName),
    'must be a non-empty array of agent type names in build and continue modes; there is no string form')
  need('seat_types', a.seat_types.every((t) => !READ_ONLY_TYPES.includes(t)), 'may not hold a read-only agent type: every seat writes its own return file')
  need('base', a.base === undefined || (isText(a.base) && SHA_RE.test(a.base)), 'must be a commit sha of 7 to 40 lowercase hex digits when given')
  checkLanes(a)
}

function checkContinue(a) {
  need('brief_file', isAbsPath(a.brief_file), PATH_RULE + ' in continue mode')
  need('prior', isMap(a.prior) && Object.values(a.prior).every(isAbsPath), 'must be an object { seat id: return_path } in continue mode; every return_path ' + PATH_RULE)
  need('earlier_returns_dirs', Array.isArray(a.earlier_returns_dirs) && a.earlier_returns_dirs.length > 0 && a.earlier_returns_dirs.every(isAbsPath),
    'must list the returns_dir of every earlier run of the round in continue mode; every entry ' + PATH_RULE)
  need('seats', Array.isArray(a.seats) && a.seats.every(seatOk), 'must list seats as { id, agent_type, model, effort, note? } in continue mode')
  need('seats', a.seats.length > 0 || Object.keys(a.prior).length > 0, 'may be empty only when args.prior names the earlier returns to verify')
  const defects = seatDefects(a.seats)
  need('seats', defects.length === 0, 'are refused: ' + defects.join('; '))
  const stray = a.seats.filter((s) => laneFor(a.lanes, s.id) === undefined || laneFor(a.lanes, s.id).agent_type !== s.agent_type)
  need('seats', stray.length === 0, 'seats ' + stray.map((s) => s.id).join(', ') + ' must each be a lane of args.lanes with the same agent_type')
  const inside = Object.keys(a.prior).filter((id) => within(a.prior[id], a.returns_dir))
  need('prior', inside.length === 0, 'paths of ' + inside.map(shown).join(', ') + ' lie inside args.returns_dir; every run needs its own returns folder (I-1)')
  const reused = a.earlier_returns_dirs.map((d, i) => (within(a.returns_dir, d) || within(d, a.returns_dir) ? i : -1)).filter((i) => i >= 0)
  need('returns_dir', reused.length === 0, 'equals, lies inside or holds args.earlier_returns_dirs entry ' + reused.join(', ') + '; every run needs its own returns folder (I-1)')
}

function checkContractMode(a) {
  need('task', isText(a.task), 'is required in contract mode')
  need('contract_dir', isAbsPath(a.contract_dir), PATH_RULE)
  need('contract_type', a.contract_type === undefined || known(CONTRACT_MODELS, a.contract_type), 'must be one of ' + Object.keys(CONTRACT_MODELS).join(', ') + ' when given')
  need('version', a.version === undefined || (Number.isInteger(a.version) && a.version >= 1), 'must be a positive integer when given')
  need('prior_contract', a.version === undefined || a.version === 1 || isAbsPath(a.prior_contract), 'is required from version 2: the contract file the new version folds findings into; ' + PATH_RULE)
}

function checkArgs(a) {
  need('(object)', isMap(a), 'must be an object')
  need('mode', MODES.includes(a.mode), a.mode === 'fresh' ? "'fresh' is retired: run mode 'contract', then mode 'build'" : "must be 'contract', 'build' or 'continue'")
  need('label', isName(a.label), 'must be a name of letters, digits, dot, dash or underscore')
  need('critic_type', READ_ONLY_TYPES.includes(a.critic_type), 'must be a read-only agent type (' + READ_ONLY_TYPES.join(', ') + '): the critic runs after verify and must not be able to rewrite a return file')
  need('sensitive', a.sensitive === undefined || typeof a.sensitive === 'boolean', 'must be a boolean when given')
  if (a.mode === 'contract') return checkContractMode(a)
  checkBuildArgs(a)
  if (a.mode === 'continue') checkContinue(a)
}

checkArgs(args)
const LABEL = args.label
const returnPath = (stage, id) => args.returns_dir + '/' + stage + '-' + id + '.json'
const securityModel = () => (args.sensitive === true ? 'opus' : 'sonnet')
const rangeText = () => (args.base === undefined ? "the commits named in the build seats' return files" : args.base + '..HEAD')
const scopeText = () => "Scope: this round's commits (" + rangeText() + '), followed into what they reach: callers and consumers (queues, workers, frontends), the data model, configuration and security boundaries' +
  ' (stopping rule item 8, .claude/skills/deliver/references/round.md section 1). A finding is one of the five classes of item 2 and carries its class; report only what the change causes or exposes, except that a pre-existing' +
  ' security, privacy, data-loss or monetary-integrity defect seen within that reach is reported too, marked PRE-EXISTING (pre_existing: true). Wording, style, ledger, docblock, commit-message' +
  ' and test-structure points are not findings unless they make one of the five classes true.'

function writeHow(stage, path) {
  const heredoc = 'set -o noclobber; cat > ' + path + " <<'EOF' ... EOF"
  if (stage === 'verify') return ' You have Bash and no Write: write the file as (' + heredoc + '), so an existing file is refused and never overwritten, and check that node parses it.'
  return ' Without a Write tool, write it as (' + heredoc + '), so an existing file is refused and never overwritten. With either tool, never replace a file already at that path: return PAUSE naming it.'
}

const selfCheck = (path) => "node -e 'JSON.parse(require(\"fs\").readFileSync(process.argv[1],\"utf8\"))' " + path + '; echo "EXIT=$?"'

// The template's TDD default, in every build, closing and touch prompt (.claude/rules/tdd-discipline.md).
const TDD_RULE = ' Test first, two commits per change (.claude/rules/tdd-discipline.md, "The two-commit rule for agent work"): record the failing run of the new test, commit the test alone as test(scope),' +
  ' then commit the production change that turns it green as feat(scope) or fix(scope), each commit by pathspec under the commit lock (round.md section 2). Prove each of your own tests once by reverting its change and seeing it red.'

function buildEnding(path) {
  return ' Build to the contract. ' + PAUSE_SENTENCE + TDD_RULE + ' Run your one gate once at the end, under the gate lock (round.md section 2).' + LOCK_RULE + ' Self-check your return file with ' +
    selfCheck(path) + ' before returning.'
}

const LANE_STATUS = 'DONE only when paused_items is empty, otherwise PAUSE: an item left in paused_items makes your status PAUSE, never DONE'

function returnContract(stage, id, lane = false) {
  const path = returnPath(stage, id)
  const status = stage === 'verify' ? 'DONE when every item carries a verdict, otherwise FAILED or PAUSE with each unfinished item in paused_items' : 'DONE, FAILED or PAUSE, the same as in the file'
  const pointerShape = lane ? '{ status, digest, return_path, paused_count }' : '{ status, digest, return_path }'
  const count = lane ? '; paused_count the exact number of items in paused_items of your file, 0 when there are none' : ''
  return '\n\nRETURN CONTRACT (C1, C2). Write your full return as one JSON object to ' + path + ' with this shape: ' + SHAPES[stage] +
    '. No array in it is capped: list every commit, finding, out-of-list file and paused item.' + FINDING_FORM + writeHow(stage, path) +
    ' Then return to the script only ' + pointerShape + ': status ' + (lane ? LANE_STATUS : status) + '; digest a plain summary of at most ' + DIGEST_ASK +
    ' characters; return_path exactly ' + path + count + '. A longer digest or any other path stops the round.' + (stage === 'fix' ? buildEnding(path) : '')
}

function checkPointer(label, ret, path) {
  if (typeof ret.digest !== 'string') throw new Error(label + ': digest is missing or not a string (C1)')
  if (ret.digest.length > DIGEST_MAX) throw new Error(label + ': digest is ' + ret.digest.length + ' characters, over the ' + DIGEST_MAX + ' cap (C1)')
  if (ret.return_path !== path) throw new Error(label + ': return_path ' + ret.return_path + ' is not ' + path + ' (C1)')
  return { status: ret.status, digest: ret.digest, return_path: ret.return_path }
}

const digestLine = (e) => '- ' + e.id + ' (' + e.status + ', full return ' + e.return_path + '): ' + e.digest
const findingLines = (list) => list.map((f) => '- ' + f.severity + ' (class ' + f.class + ') ' + f.where + ': ' + f.issue + ' (fix: ' + f.fix + ')').join('\n')

// ---- mode contract: the designer or the integration lead writes the contract, a critic attacks the contract file ----

function contractText(path) {
  const v = args.version === undefined ? 1 : args.version
  const fold = v === 1 ? '' : ' This is version ' + v + ': read ' + args.prior_contract + ', fold into one complete new contract every BLOCKING and CRITICAL finding the task lists, and never edit the earlier file.'
  return 'Write the round contract of round ' + LABEL + ' (version ' + v + ') from the template .claude/skills/deliver/templates/round-contract.md, for this task: ' + args.task + fold +
    '\n\nFill every section of the template: every state, sort order, focus and label rule, the copy, the data shape pasted verbatim from the route and model source with its file:line, the touched tests found by a Grep for the changed modules,' +
    ' each builder lane as { id, agent_type, files } (at most ' + MAX_LANES + ' lanes, pairwise disjoint by exact path, a shared i18n file in one lane only), the render matrix pointer (.claude/skills/deliver/references/test-patterns.md, Render matrix)' +
    ' and every open question with your recommended default. A design question on a user-facing screen is answered in the contract, never left to a builder or to the orchestrator mid-build.' +
    ' For a contract that is not a screen (a gate, script, harness or service), fill the template section "Mechanism, probes and self-test walk": every expected output is derived at the pins, never copied. A read-only probe settles only what the files say; an output that depends on how code or a test harness runs (a mock and its reset, a token or fixture helper, a seed against an index, an exit code) is run by you at the pins in a scratch worktree with the real helpers, its log path cited, or marked BUILDER PROBE for the red run of the builder, never asserted from a read. Text carried from an earlier version is held to the same rule. State the property and the command that proves it rather than the test mechanism where the builder can choose it. The walk lists each planted case with every check that fires.' +
    ' Write the contract to ' + path + '. You have Bash and no Write: write it as (set -o noclobber; cat > ' + path + " <<'EOF' ... EOF), so an existing file is refused and never overwritten; if the path already exists, return PAUSE naming it." +
    ' Then return only { status, digest, contract_path, lanes, questions }: status DONE, or PAUSE when you cannot draft without an answer, with each question in questions (at most 5);' +
    ' digest a plain summary of at most ' + DIGEST_ASK + ' characters; contract_path exactly ' + path + '; lanes the lanes of the file.'
}

const critiqueText = (path) => 'You are attacking the CONTRACT FILE ' + path + ' of round ' + LABEL + ', not a diff. Read it completely with the Read tool first.' + CONTRACT_ATTACKS

function checkContractReturn(ret, path) {
  if (typeof ret.digest !== 'string' || ret.digest.length > DIGEST_MAX) throw new Error('contract:' + LABEL + ': digest is missing or over the ' + DIGEST_MAX + ' cap (C1)')
  if (ret.contract_path !== path) throw new Error('contract:' + LABEL + ': contract_path ' + shown(ret.contract_path) + ' is not ' + path + ' (C1)')
}

async function runContract() {
  const type = args.contract_type === undefined ? 'uiux-designer' : args.contract_type
  const path = args.contract_dir + '/contract-' + LABEL + '-v' + (args.version === undefined ? 1 : args.version) + '.md'
  phase('Contract')
  let ret
  try {
    ret = await agent(contractText(path),
      { label: 'contract:' + LABEL, phase: 'Contract', schema: CONTRACT_POINTER, agentType: type, model: CONTRACT_MODELS[type], effort: 'high' })
  } catch (err) {
    // The seat may have written the whole contract before its return failed; say where to look instead of dying.
    const reason = String(err instanceof Error ? err.message : err).slice(0, 200)
    return { stopped: 'Contract seat failed its return (' + reason + '); the seat may have written the contract first: read ' + path + ' before re-running', contract_path: path }
  }
  if (ret === null || ret === undefined || ret.status !== 'DONE') return { stopped: 'Contract did not finish: ' + (ret ? ret.status : 'NO RETURN'), contract: ret === undefined ? null : ret }
  checkContractReturn(ret, path)
  phase('Critique')
  const critic = await agent(critiqueText(path),
    { label: 'critique:' + LABEL, phase: 'Critique', schema: CRITIC, agentType: args.critic_type, model: 'opus', effort: 'high' })
  if (critic === null || critic === undefined) return { stopped: 'Critique did not finish: NO RETURN', contract_path: path, contract: ret }
  return { phase: 'contract', contract_path: path, critic, contract: ret }
}

// ---- modes build and continue ----

function setDefects(set) {
  const seatOf = (id) => set.seats.find((s) => s.id === id)
  const sameFiles = (a, b) => Array.isArray(b) && a.length === b.length && [...a].sort().join('\n') === [...b].sort().join('\n')
  const missing = args.lanes.filter((l) => seatOf(l.id) === undefined).map((l) => 'lane "' + l.id + '" has no seat in the brief set')
  const stray = set.seats.filter((s) => laneFor(args.lanes, s.id) === undefined).map((s) => 'seat "' + s.id + '" is not a lane')
  const drift = args.lanes.filter((l) => seatOf(l.id) !== undefined && (seatOf(l.id).agent_type !== l.agent_type || !sameFiles(l.files, seatOf(l.id).files)))
    .map((l) => 'seat "' + l.id + '" differs from its lane in agent_type or files')
  return [...missing, ...stray, ...drift]
}

function briefText() {
  const lanes = args.lanes.map((l) => '- ' + l.id + ' (' + l.agent_type + '): ' + l.files.join(', ')).join('\n')
  return 'Write the brief set of round ' + LABEL + ' from the reviewed contract file ' + args.contract + '. Read it completely with the Read tool first: it is the one source of every state, rule, copy line and data shape the builders build to.' +
    ' Each seat tail tells its builder to build to the contract, to edit only the files of its own lane, and that a question the contract does not answer is PAUSE, never a choice.' +
    '\n\nThe builder seats are the lanes below, one seat per lane. A seat id is its lane id, its agent_type is its lane agent type, its files are exactly its lane files, and its model is the model: line of .claude/agents/<agent_type>.md.' + TDD_RULE + '\n' +
    lanes + '\nAllowed seat agent types: ' + args.seat_types.join(', ') + '.'
}

function buildStages(set) {
  const bad = set.seats.map((s, i) => (isName(s.id) ? -1 : i)).filter((i) => i >= 0)
  if (bad.length > 0) throw new Error('pw:' + LABEL + ': the seat ids at index ' + bad.join(', ') + ' are not file-safe names')
  const defects = [...seatDefects(set.seats), ...setDefects(set)]
  if (defects.length > 0) throw new Error('pw:' + LABEL + ': ' + defects.join('; '))
  const join = (tail) => set.pre + '\n\n' + tail
  return {
    brief: { seats: set.seats.map((s) => ({ id: s.id, files: s.files })), premise_failures: set.premise_failures, questions: set.questions },
    seats: set.seats.map((s) => ({ id: s.id, agent_type: s.agent_type, model: s.model, effort: s.effort, prompt: join(s.tail) })),
    verify: join(set.verify_tail),
    review: join(set.review_tail),
    critic: join(set.critic_tail),
  }
}

function priorText() {
  const ids = Object.keys(args.prior)
  if (ids.length === 0) return ' No seat of the earlier run finished.'
  return ' The full returns of the seats that finished in the earlier run (claims to check, not evidence):\n' + ids.map((id) => '- ' + id + ': ' + args.prior[id]).join('\n')
}

function pointer(what) {
  return 'Your complete instructions are in the JSON file ' + args.brief_file + '. Read its "pre" field in full first (the stable prefix every stage of round ' + LABEL +
    ' shares), then ' + what + '. Both are long: read them completely with the Read tool before acting, and follow them exactly.\n\nCONTEXT: round ' + LABEL +
    ' is a continuation; an earlier run of it stopped before every stage finished. The reviewed contract is ' + args.contract + '.' + priorText()
}

function continueStages() {
  const note = (s) => (isText(s.note) ? '\n\nRESUME NOTE FOR YOUR SEAT (read before anything else): ' + s.note : '')
  return {
    brief: { brief_file: args.brief_file, prior: args.prior },
    seats: args.seats.map((s) => ({ id: s.id, agent_type: s.agent_type, model: s.model, effort: s.effort,
      prompt: pointer('the "tail" of the entry with id "' + s.id + '" in its "seats" array, which is your brief') + note(s) })),
    verify: pointer('its "verify_tail" field, which is your brief') + ' A seat that was resumed made its commits across two runs; judge them as one seat.',
    review: pointer('its "review_tail" field, which is your brief'),
    critic: pointer('its "critic_tail" field, which is your brief'),
  }
}

function callSeat(seat, earlier) {
  const before = earlier.length === 0 ? '' : '\n\nEarlier seats of this round have finished. Their digests and full return files (claims to check, not evidence):\n' + earlier.map(digestLine).join('\n')
  return agent(seat.prompt + before + returnContract('fix', seat.id),
    { label: 'build:' + seat.id, phase: 'Build', schema: POINTER, agentType: seat.agent_type, model: seat.model, effort: seat.effort })
}

function settle(seat, ret) {
  const path = returnPath('fix', seat.id)
  if (ret === null || ret === undefined) return { id: seat.id, status: 'NO RETURN', digest: null, return_path: path }
  checkPointer('fix:' + seat.id, ret, path)
  return { id: seat.id, status: ret.status, digest: ret.digest, return_path: ret.return_path }
}

// A lane seat's paused_count is validated whatever its status, because the count is the only sight the script has of paused_items.
function settleLane(seat, ret) {
  const settled = settle(seat, ret)
  if (ret === null || ret === undefined) return settled
  if (!Number.isInteger(ret.paused_count) || ret.paused_count < 0) throw new Error('fix:' + seat.id + ': paused_count is missing or not a non-negative whole number (C1)')
  return { ...settled, paused_count: ret.paused_count }
}

// Why a closing or touch seat stops the line, or null. The text keeps to the characters ledger.mjs round recognizes in a stopped round.
function seatHalt(seat) {
  if (seat.status !== 'DONE') return seat.id + ' ' + seat.status
  if (seat.paused_count === 0) return null
  return seat.id + ' returned paused_count ' + seat.paused_count + ', and nothing is dropped or deferred past its release, stopping rule item 1'
}

async function runInOrder(seats) {
  const done = []
  for (const s of seats) {
    const lineHolds = done.every((d) => d.status === 'DONE')
    done.push(lineHolds ? settle(s, await callSeat(s, done)) : { id: s.id, status: 'NOT RUN', digest: null, return_path: returnPath('fix', s.id) })
  }
  return done
}

// Validation runs after parallel() resolves, never inside a thunk: parallel() turns a thrown thunk into null.
async function runSeats(seats) {
  if (seats.length === 0) return []
  phase('Build')
  if (args.sequential === true) return runInOrder(seats)
  const rets = await parallel(seats.map((s) => () => callSeat(s, [])))
  return seats.map((s, i) => settle(s, rets[i]))
}

const LOCK_RULE = ' Never remove, rewrite or replace a lock whose owner line you did not write, even one past its age limit: a failed mkdir means wait,' +
  ' and a lock past its limit is a PAUSE with its owner line quoted (round.md section 2; a measured incident: two verifiers broke this rule in one day).' +
  ' Stop only a process you started in your own clone or worktree; never kill by port.'

const verifyAddendum = () => '\n\nVerification standard of this round: run the one gate once on the merged range (' + rangeText() + '), under the gate lock (round.md section 2);' + LOCK_RULE +
  ' run the render matrix once (.claude/skills/deliver/references/test-patterns.md, Render matrix) when the round changes a user-facing screen;' +
  " run two or three sampled revert proofs, chosen from the builders' lists, in a detached worktree and never in the shared checkout; quote every EXIT line verbatim."

async function runVerify(text, results) {
  phase('Verify')
  const own = results.length === 0 ? '\n\nNo build seat ran in this run: the earlier returns named above are the work to verify.'
    : '\n\nSeat digests and full return files of this run (claims to check, not evidence):\n' + results.map(digestLine).join('\n')
  const vret = await agent(text + verifyAddendum() + own + returnContract('verify', LABEL),
    { label: 'verify:' + LABEL, phase: 'Verify', schema: POINTER, agentType: 'verifier', model: 'sonnet', effort: 'high' })
  if (vret === null || vret === undefined) return { status: 'NO RETURN', verify: null }
  const verify = checkPointer('verify:' + LABEL, vret, returnPath('verify', LABEL))
  return { status: verify.status, verify }
}

async function runReview(stages, verify) {
  phase('Review')
  const criticText = scopeText() + '\n\n' + stages.critic + ATTACK_LIST + '\n\nVerifier digest (full return ' + verify.return_path + '; claims to check, not evidence): ' + verify.digest
  const [review, critic] = await parallel([
    () => agent(scopeText() + '\n\n' + stages.review, { label: 'review:' + LABEL, phase: 'Review', schema: REVIEW, agentType: 'security', model: securityModel(), effort: 'high' }),
    () => agent(criticText, { label: 'critic:' + LABEL, phase: 'Review', schema: CRITIC, agentType: args.critic_type, model: 'sonnet', effort: 'high' }),
  ])
  const missing = [['review', review], ['critic', critic]].filter(([, r]) => r === null || r === undefined).map(([name]) => name + ':' + LABEL)
  return { review, critic, missing }
}

// ---- the stopping rule (stopping rule items 3 and 7) ----
// A finding at MAJOR or above returns next and no closing runs (item 3). Otherwise one closing batch fixes every finding, is
// verified and reviewed once; that review reopens the lane on any finding outside classes 1 and 5, or at MAJOR or above, and
// otherwise its MINORs are fixed once by a touch seat, verified, and not reviewed again (item 7).

const isRaised = (f) => RAISED.includes(f.severity)
const reopens = (f) => ![1, 5].includes(f.class) || isRaised(f)
const names = (f, file) => f.where === file || f.where.startsWith(file + ':')

function closingLane(findings) {
  const score = (lane) => findings.filter((f) => lane.files.some((file) => names(f, file))).length
  return args.lanes.reduce((best, lane) => (score(lane) > score(best) ? lane : best))
}

function laneSeatText(kind, lane, why) {
  return kind + ' of round ' + LABEL + ', lane ' + lane.id + ' (your files: ' + lane.files.join(', ') + '). ' + why +
    ' Fix every one of them on the files of your lane only, each with a test seen red before the fix and green after.' + TDD_RULE +
    ' A finding that names a file outside your lane goes to paused_items with its text and is never edited. Nothing is dropped or deferred past its release' +
    ' (stopping rule item 1), so a paused item stops the round. The reviewed contract is ' + args.contract + '.'
}

function closingSeatText(ctx, lane) {
  return laneSeatText('CLOSING SEAT', lane, "The round is built, verified and reviewed, and the findings below are the round's remaining findings, none at MAJOR or above," +
    ' in the five classes of stopping rule item 2.') + '\n\nFindings:\n' + findingLines(ctx.findings)
}

function laneSeat(stage, lane, text) {
  const id = stage + '-' + lane.id
  return agent(text + returnContract('fix', id, true),
    { label: stage + ':' + LABEL, phase: 'Closing', schema: LANE_POINTER, agentType: lane.agent_type, model: BUILDER_MODELS[lane.agent_type], effort: 'high' })
    .then((ret) => settleLane({ id }, ret))
}

async function laneVerify(stage, seat, text) {
  const ret = await agent(text + returnContract('verify', LABEL + '-' + stage), { label: 'verify-' + stage + ':' + LABEL, phase: 'Closing', schema: POINTER, agentType: 'verifier', model: 'sonnet', effort: 'high' })
  if (ret === null || ret === undefined) return { status: 'NO RETURN', pointer: null }
  const pointerOut = checkPointer('verify-' + stage + ':' + LABEL, ret, returnPath('verify', LABEL + '-' + stage))
  return { status: pointerOut.status, pointer: pointerOut }
}

function verifyText(ctx, { what, seat, findings }) {
  return ctx.stages.verify + verifyAddendum() + '\n\nThis is the verification of the ' + what + ' of round ' + LABEL + ', not of the whole round. It fixed the findings below; verify only those fixes,' +
    ' each with its test seen red before and green after, and run the one gate once. Its digest and full return file (claims to check, not evidence):\n' + digestLine(seat) +
    '\n\nFindings it was given:\n' + findingLines(findings)
}

function closingReview(ctx, done) {
  const text = scopeText() + '\n\n' + ctx.stages.review + '\n\nThis is the one bounded review of the CLOSING BATCH of round ' + LABEL + ': review the closing seat\'s fixes of the findings below and check that they do not conflict' +
    ' with one another or with the round (shared types, retries, serialization, configuration, ordering). Closing seat and verifier digests (claims to check, not evidence):\n' + digestLine(done.seat) +
    '\n' + digestLine({ id: 'verify-closing', ...done.verify }) + '\n\nFindings it was given:\n' + findingLines(ctx.findings)
  return agent(text, { label: 'review-closing:' + LABEL, phase: 'Closing', schema: REVIEW, agentType: 'security', model: securityModel(), effort: 'high' })
}

const closedStop = (report, why) => ({ closing: report, stopped: 'Closing did not finish: ' + why, owes_verification: true })

async function runClosing(ctx) {
  const lane = closingLane(ctx.findings)
  const report = { lane: lane.id, findings: ctx.findings.length }
  phase('Closing')
  report.seat = await laneSeat('closing', lane, closingSeatText(ctx, lane))
  const halt = seatHalt(report.seat)
  if (halt !== null) return closedStop(report, halt)
  const verified = await laneVerify('closing', report.seat, verifyText(ctx, { what: 'CLOSING BATCH', seat: report.seat, findings: ctx.findings }))
  report.verify = verified.pointer
  if (verified.status !== 'DONE') return closedStop(report, 'verify ' + verified.status)
  report.review = await closingReview(ctx, { seat: report.seat, verify: verified.pointer })
  if (report.review === null || report.review === undefined) return closedStop(report, 'review NO RETURN')
  const reopen = report.review.findings.filter(reopens)
  if (reopen.length > 0) return { closing: report, reopen: { rule: 'stopping rule item 7', findings: reopen } }
  return report.review.findings.length === 0 ? { closing: report } : { closing: report, ...await runTouch(ctx, lane, report.review.findings) }
}

async function runTouch(ctx, lane, findings) {
  const touch = { lane: lane.id }
  const stop = (why) => ({ touch, stopped: 'Closing did not finish: touch ' + why, owes_verification: true })
  touch.seat = await laneSeat('touch', lane, laneSeatText('TOUCH SEAT', lane, 'The closing batch is fixed, verified and reviewed once, and that review left only the MINOR findings below,' +
    ' of class (1) or (5) of stopping rule item 2 (item 7). They are fixed once and no review follows.') + '\n\nFindings:\n' + findingLines(findings))
  const halt = seatHalt(touch.seat)
  if (halt !== null) return stop(halt)
  const verified = await laneVerify('touch', touch.seat, verifyText(ctx, { what: 'TOUCH SEAT', seat: touch.seat, findings }))
  touch.verify = verified.pointer
  return verified.status === 'DONE' ? { touch } : stop('verify ' + verified.status)
}

// ---- the run ----

if (args.mode === 'contract') return await runContract()

let stages
if (args.mode === 'build') {
  phase('Brief')
  const set = await agent(briefText(), { label: 'pw:' + LABEL, phase: 'Brief', schema: SET, agentType: 'prompt-writer', model: 'haiku', effort: 'high' })
  if (set === null || set === undefined || set.status !== 'DONE') return { stopped: 'brief set not DONE', set }
  stages = buildStages(set)
} else {
  stages = continueStages()
}

const results = await runSeats(stages.seats)
const seats = Object.fromEntries(results.map((r) => [r.id, r]))
const unfinished = results.filter((r) => r.status !== 'DONE')
if (unfinished.length > 0) {
  return { stopped: 'Fix did not finish: ' + unfinished.map((r) => r.id).join(', '), paused: unfinished, owes_verification: true, seats }
}

const verified = await runVerify(stages.verify, results)
if (verified.status !== 'DONE') return { stopped: 'Verify did not finish: ' + verified.status, verify: verified.verify, seats, owes_verification: true }

const { review, critic, missing } = await runReview(stages, verified.verify)
const out = { brief: stages.brief, seats, verify: verified.verify, review, critic }
if (missing.length > 0) return { ...out, stopped: 'Review did not finish: ' + missing.join(', ') }
const all = [...review.findings, ...critic.findings]
if (all.some(isRaised)) return { ...out, next: { rule: 'stopping rule item 3', findings: all } }
return all.length === 0 ? out : { ...out, ...await runClosing({ stages, findings: all }) }
