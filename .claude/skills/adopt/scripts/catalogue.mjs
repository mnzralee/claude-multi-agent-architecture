#!/usr/bin/env node
// catalogue.mjs: the generated component catalog of this kit, and the tool that copies a subset of it into
// another project. Node built-ins only. Run from anywhere: the kit root is four folders above this file, or the
// folder named by --root.
//
//   node .claude/skills/adopt/scripts/catalogue.mjs build                  write catalogue.json at the kit root
//   node .claude/skills/adopt/scripts/catalogue.mjs check                  exit 1 if catalogue.json or docs/CATALOGUE.md
//                                                                          is stale, a depends_on id or pack member is
//                                                                          unknown, or a component sits in no pack
//   node .claude/skills/adopt/scripts/catalogue.mjs closure <id|pack:name>... [--with-cites]   ids and files of the closure
//   node .claude/skills/adopt/scripts/catalogue.mjs copy <target> <id|pack:name>... [--dry-run] [--with-cites]
//   node .claude/skills/adopt/scripts/catalogue.mjs docs                   write docs/CATALOGUE.md from catalogue.json
//   node .claude/skills/adopt/scripts/catalogue.mjs info                   kit root, plugin name, install command
//   node .claude/skills/adopt/scripts/catalogue.mjs --self-test            fixture kits in a temporary folder
//
// Exit 0 pass, 1 a failed check or a CONFLICT during copy, 2 usage or unreadable input.
//
// Scanning pragmas, honored only at the end of a line: a line ending in the ignore pragma is not scanned for
// dependencies, runtimes or placeholders, and neither are the lines between an off pragma and an on pragma.
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import {
  accessSync, constants, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, delimiter, dirname, extname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const SELF = fileURLToPath(import.meta.url);
const DEFAULT_ROOT = resolve(dirname(SELF), '..', '..', '..', '..');
const PACKS_REL = '.claude/skills/adopt/packs.json';
const CATALOG_REL = 'catalogue.json';
const DOCS_REL = 'docs/CATALOGUE.md';
const SCRIPT_REL = '.claude/skills/adopt/scripts/catalogue.mjs';

const TEXT_EXT = new Set(['.md', '.mjs', '.js', '.cjs', '.py', '.sh', '.ps1', '.json', '.txt', '.yml', '.yaml', '.html', '.css', '.sql', '.toml', '.example', '']);
const CODE_EXT = new Set(['.mjs', '.js', '.cjs']);
const SKIP_NAMES = new Set(['.DS_Store', 'node_modules', '__pycache__', '.git']);
const ASSET_DIRS = ['bin', 'governance', 'plans', 'progress', 'templates'];
const NOT_CATALOGED = [
  { path: '.claude/settings.json', reason: 'project settings: merge permissions and hook wiring by hand, never copy over' },
  { path: '.claude/settings.local.json.example', reason: 'personal settings example: copy once to settings.local.json by hand' },
  { path: '.claude/hooks/hooks.json', reason: 'plugin-mode hook wiring, used only when the kit is installed as a plugin' },
];
const CLAUDE_TOOLS = new Set(['Workflow tool', 'CronCreate']); // adopt-scan: ignore
// Runtime detection. adopt-scan: off
// An external CLI counts only in command position: at the start of a line (after an optional "$ ", VAR=value
// prefixes, sudo or npx), or after &&, ||, ; or a spaced pipe. A mention in prose or inline code is not a requirement.
const CMD_START = String.raw`(?:^[ \t]*(?:\$[ \t]+)?(?:[A-Z_][A-Z0-9_]*=\S*[ \t]+)*(?:sudo[ \t]+|npx[ \t]+|pnpm[ \t]+(?:exec[ \t]+|dlx[ \t]+)?|yarn[ \t]+)?|(?:&&|\|\||;|\|[ \t])[ \t]*(?:npx[ \t]+)?)`;
const cli = (name, after) => new RegExp(`${CMD_START}${name}${after}`, 'm');
const CLI_PATTERNS = [
  ['knip', cli('knip', String.raw`(?=[ \t]|$)`)],
  ['gh', cli('gh', String.raw`[ \t]+(?:pr|issue|api|run|release|repo|auth|workflow)\b`)],
  ['docker', cli('docker', String.raw`(?:-compose\b|[ \t]+[a-z])`)],
  ['kubectl', cli('kubectl', String.raw`[ \t]+[a-z]`)],
  ['helm', cli('helm', String.raw`[ \t]+[a-z]`)],
  ['terraform', cli('terraform', String.raw`[ \t]+[a-z]`)],
];
const PLAYWRIGHT_IMPORT = /(?:\bfrom\s+|[rR]equire(?:\([^()]*\))?\(\s*|\bimport\(\s*)['"](?:playwright|playwright-core|@playwright\/test)['"]/;
const WORKFLOW_CALL = /\bawait\s+(?:agent|parallel)\s*\(|\bphase\s*\(\s*['"`]/;
const WORKFLOW_CITE = /\.claude\/workflows\/[\w.-]+\.(?:js|mjs)\b/;
const CRON = /\bCronCreate\b/;
// A shell script that runs node or python3 itself, anywhere in a line (inside a function, after a pipe).
const SH_RUNS_NODE = /(?:^|[\s;&|({`$])node[ \t]+(?:-[ep]\b|\S+\.(?:mjs|js|cjs)\b)/m;
const SH_RUNS_PYTHON = /(?:^|[\s;&|({`$])python3[ \t]+(?:-[cIu]\b|\S+\.py\b)/m;
const SELF_TEST_FLAG = /['"`]--self-test['"`]/;
const CUSTOMIZE = /\[CUSTOMIZE\b[^\]\n]*\]?/g;
const CLAUDE_PATH = /\.claude\/((?:agents|skills|rules|hooks|workflows|prompts|standards|bin|governance|plans|progress|templates)\/[^\s'"`)\]>,;|]*)/g;
const REL_PATH = /(?<![\w/.])((?:\.\.\/)+[\w.\-/]+)/g;
const DOC_PATH = /(?<![\w./-])docs\/([\w.\-/]+?\.md)\b/g;
const AGENT_TYPE = /\b(?:agentType|subagent_type|agent_type)["']?\s*[:=]\s*["']([a-z][a-z0-9-]*)["']/g;
const SLASH_SKILL = /(?:^|[\s`(\[|"'])\/([a-z][a-z0-9-]*)(?=$|[\s`).,;:!?\]|"'])/gm;
const INVOKE_VERB = /\b(?:run|runs|invoke|invokes|call|calls|then)\s+`?$/i;
// A code line carrying the marker below opens a dispatch table: each quoted key that names an agent, up to the line
// that closes the object, is an agent the script dispatches by looking it up (const SEATS = { 'name': 'opus', ... }).
const DISPATCH_TABLE = /adopt-scan: dispatch-keys\b/;
const TABLE_KEY = /^\s*['"]([a-z][a-z0-9-]*)['"]\s*:/;
// adopt-scan: on
const EXEC_PATH = /\.(?:mjs|js|cjs|py|sh|ps1)$/;
const PLACEHOLDER = /[<>{}*$[\]]|\.\.\.|^(?:name|your-[\w-]+|x|foo)(?:\.md)?$/i;

class UsageError extends Error {}

// ---------- small helpers ----------

const posix = (p) => p.split(sep).join('/');
const sortUnique = (xs) => [...new Set(xs)].sort();
// Line endings are normalized on read, so a CRLF working copy (core.autocrlf on Windows) builds the same catalog as an
// LF checkout: the frontmatter regex below cannot match a line that ends in \r.
const readText = (abs) => readFileSync(abs, 'utf8').replace(/\r\n/g, '\n');

function walkFiles(absDir) {
  if (!existsSync(absDir)) return [];
  const out = [];
  for (const name of readdirSync(absDir).sort()) {
    if (SKIP_NAMES.has(name) || name.endsWith('.pyc')) continue;
    const abs = join(absDir, name);
    if (statSync(abs).isDirectory()) out.push(...walkFiles(abs));
    else out.push(abs);
  }
  return out;
}

function listDir(absDir) {
  return existsSync(absDir) ? readdirSync(absDir).filter((n) => !SKIP_NAMES.has(n)).sort() : [];
}

const stemOf = (name) => name.split('.')[0];

function stableJson(value) {
  return `${JSON.stringify(value, null, 2)}\n`;
}

// The lines a scan may read: pragma lines and off/on blocks are blanked, so line numbers stay true. A pragma counts
// only at the end of its line (optionally closed by --> or */), so prose that names a pragma is still scanned.
const PRAGMA = /adopt-scan: (off|on|ignore)\s*(?:-->|\*\/)?\s*$/;
function scannableLines(text) {
  let off = false;
  return text.split('\n').map((line) => {
    const m = PRAGMA.exec(line);
    if (m && m[1] === 'off') { off = true; return ''; }
    if (m && m[1] === 'on') { off = false; return ''; }
    if (off || (m && m[1] === 'ignore')) return '';
    return line;
  });
}

// ---------- frontmatter, purpose, related ----------

function parseFrontmatter(text) {
  const lines = text.split('\n');
  if (lines[0].trim() !== '---') return { fields: {}, hasPaths: false };
  const fields = {};
  let hasPaths = false;
  for (let i = 1; i < lines.length; i += 1) {
    const line = lines[i];
    if (line.trim() === '---') break;
    const m = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line);
    if (!m) continue;
    const [, key, raw] = m;
    if (key === 'paths') hasPaths = true;
    if (raw === '>' || raw === '|' || raw === '>-' || raw === '|-') {
      const block = [];
      while (i + 1 < lines.length && /^\s+\S/.test(lines[i + 1])) { i += 1; block.push(lines[i].trim()); }
      fields[key] = block.join(' ');
    } else {
      fields[key] = raw.replace(/^(['"])(.*)\1$/, '$2').replace(/\\"/g, '"');
    }
  }
  return { fields, hasPaths };
}

function firstHeading(text) {
  const m = /^#{1,3}\s+(.+)$/m.exec(text);
  return m ? m[1].trim() : '';
}

function firstComment(text) {
  const lines = text.split('\n');
  const doc = /^\s*(?:"""|''')\s*(.*)$/;
  for (let i = 0; i < Math.min(lines.length, 40); i += 1) {
    const line = lines[i];
    if (i === 0 && line.startsWith('#!')) continue;
    const d = doc.exec(line);
    if (d) {
      if (d[1].replace(/"""|'''/g, '').trim()) return d[1].replace(/"""|'''/g, '').trim();
      for (let j = i + 1; j < lines.length; j += 1) if (lines[j].trim()) return lines[j].trim();
    }
    const c = /^\s*(?:\/\/|#)\s?(.*)$/.exec(line);
    if (c && c[1].trim() && !/^-\*-|^shellcheck|^eslint/.test(c[1].trim())) return c[1].trim();
    if (line.trim() && !c) break;
  }
  return '';
}

function tidyPurpose(text) {
  const t = text.replace(/\s+/g, ' ').trim();
  return t.length > 240 ? `${t.slice(0, 237).replace(/\s+\S*$/, '')}...` : t;
}

function purposeOf(kind, files, root) {
  const primary = files[0];
  if (!primary) return '';
  const ext = extname(primary);
  const text = TEXT_EXT.has(ext) ? readText(join(root, primary)) : '';
  if (kind === 'asset' && files.length > 1) {
    return tidyPurpose(`Folder of ${files.length} files: ${files.map((f) => basename(f)).join(', ')}`);
  }
  if (ext === '.md') {
    const { fields } = parseFrontmatter(text);
    return tidyPurpose(fields.description || firstHeading(text) || text.split('\n').find((l) => l.trim()) || '');
  }
  if (ext === '.json') {
    try {
      const j = JSON.parse(text);
      if (typeof j.description === 'string') return tidyPurpose(j.description);
    } catch { /* not JSON with a description */ }
  }
  return tidyPurpose(firstComment(text));
}

// Test, self-test and fixture files stay in a component's paths (they are copied and run), but are not scanned
// for dependencies or runtimes: their planted paths and names are test data, not references.
function isTestFile(rel) {
  return /(?:^|\/)(?:selftest|tests|__tests__|fixtures)\//.test(rel) || /\.test\.[a-z]+$/.test(rel)
    || /(?:^|\/)test_[^/]*\.py$/.test(rel) || /(?:^|\/)selftest\.mjs$/.test(rel);
}

// ---------- discovery ----------

function attachTests(root, testDirRel, owners, keyOf) {
  const attached = new Map();
  for (const abs of walkFiles(join(root, testDirRel))) {
    const rel = posix(relative(root, abs));
    const text = TEXT_EXT.has(extname(abs)) ? readText(abs) : '';
    let owner = owners.find((o) => o.mainPaths.some((p) => text.includes(p)));
    if (!owner) owner = owners.find((o) => keyOf(basename(abs)) === o.key);
    if (owner) attached.set(rel, owner.id);
  }
  return attached;
}

const normalizeKey = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '').replace(/and/g, '');

function discover(root) {
  const comps = [];
  const add = (kind, name, paths, extra = {}) => comps.push({ id: `${kind}:${name}`, kind, name, paths: sortUnique(paths), ...extra });
  const C = (...p) => join(root, '.claude', ...p);
  const rel = (abs) => posix(relative(root, abs));

  for (const f of listDir(C('agents')).filter((n) => n.endsWith('.md'))) add('agent', stemOf(f), [`.claude/agents/${f}`]);
  for (const d of listDir(C('skills'))) {
    if (!existsSync(C('skills', d, 'SKILL.md'))) continue;
    add('skill', d, walkFiles(C('skills', d)).map(rel), { root: `.claude/skills/${d}/` });
  }
  for (const f of listDir(C('rules')).filter((n) => n.endsWith('.md'))) add('rule', stemOf(f), [`.claude/rules/${f}`]);
  for (const f of listDir(C('prompts')).filter((n) => n.endsWith('.md'))) add('prompt', stemOf(f), [`.claude/prompts/${f}`]);
  for (const f of listDir(C('standards')).filter((n) => n.endsWith('.md'))) add('standard', stemOf(f).toLowerCase(), [`.claude/standards/${f}`]);

  const hookGroups = new Map();
  for (const f of listDir(C('hooks'))) {
    if (f === 'hooks.json' || statSync(C('hooks', f)).isDirectory()) continue;
    const key = stemOf(f);
    hookGroups.set(key, [...(hookGroups.get(key) || []), `.claude/hooks/${f}`]);
  }
  const hookOwners = [...hookGroups].map(([key, paths]) => ({ id: `hook:${key}`, key: normalizeKey(key), mainPaths: paths }));
  const hookTests = attachTests(root, '.claude/hooks/tests', hookOwners, (n) => normalizeKey(n.replace(/^test_/, '').replace(/\.py$/, '')));
  for (const [key, paths] of hookGroups) {
    const tests = [...hookTests].filter(([, id]) => id === `hook:${key}`).map(([p]) => p);
    add('hook', key, [...paths, ...tests]);
  }

  const flows = listDir(C('workflows')).filter((n) => /\.(?:js|mjs)$/.test(n) && statSync(C('workflows', n)).isFile());
  const flowOwners = flows.map((f) => ({ id: `workflow:${f.replace(/\.(?:js|mjs)$/, '')}`, key: normalizeKey(f.replace(/\.(?:js|mjs)$/, '')), mainPaths: [`.claude/workflows/${f}`] }));
  const flowTests = attachTests(root, '.claude/workflows/__tests__', flowOwners, (n) => normalizeKey(n.replace(/\.test\.(?:mjs|js)$/, '')));
  for (const o of flowOwners) add('workflow', o.id.slice('workflow:'.length), [...o.mainPaths, ...[...flowTests].filter(([, id]) => id === o.id).map(([p]) => p)]);

  for (const dir of ASSET_DIRS) {
    const groups = new Map();
    for (const entry of listDir(C(dir))) {
      const abs = C(dir, entry);
      const isDir = statSync(abs).isDirectory();
      const key = isDir ? entry : stemOf(entry);
      const files = isDir ? walkFiles(abs).map(rel) : [`.claude/${dir}/${entry}`];
      groups.set(key, [...(groups.get(key) || []), ...files]);
    }
    for (const [key, files] of groups) add('asset', `${dir}/${key}`, files);
  }
  return comps;
}

// ---------- reference extraction ----------

function makeResolver(root, comps) {
  const byPath = new Map();
  const byId = new Map(comps.map((c) => [c.id, c]));
  for (const c of comps) for (const p of c.paths) byPath.set(p, c.id);

  // A .claude/<folder>/... token to an id. Support folders resolve only to an existing asset (else null);
  // component folders always yield an id, so a dangling component reference surfaces as a missing id.
  function claudeToken(token) {
    const clean = token.replace(/[.:]+$/, '').replace(/:\d+(?:-\d+)?$/, '');
    if (PLACEHOLDER.test(clean)) return null;
    const segs = clean.split('/');
    const [folder, first] = segs;
    if (!first || segs.some((s) => PLACEHOLDER.test(s) && s !== '')) return null;
    const full = `.claude/${clean}`;
    if (byPath.has(full)) return byPath.get(full);
    if (ASSET_DIRS.includes(folder)) {
      const id = `asset:${folder}/${existsSync(join(root, '.claude', folder, first)) && statSync(join(root, '.claude', folder, first)).isDirectory() ? first : stemOf(first)}`;
      return byId.has(id) ? id : null;
    }
    switch (folder) {
      case 'agents': return first.endsWith('.md') ? `agent:${stemOf(first)}` : null;
      case 'skills': return `skill:${first}`;
      case 'rules': return first.endsWith('.md') ? `rule:${stemOf(first)}` : null;
      case 'prompts': return first.endsWith('.md') ? `prompt:${stemOf(first)}` : null;
      case 'standards': return first.endsWith('.md') ? `standard:${stemOf(first).toLowerCase()}` : null;
      case 'hooks': return first === 'hooks.json' || first === 'tests' ? null : `hook:${stemOf(first)}`;
      case 'workflows': return first === '__tests__' ? null : `workflow:${first.replace(/\.(?:js|mjs)$/, '')}`;
      default: return null;
    }
  }

  const docFiles = new Map();
  function docToken(relDoc) {
    if (relDoc === DOCS_REL) return null;
    const abs = join(root, relDoc);
    if (!existsSync(abs) || !statSync(abs).isFile()) return null;
    const id = `doc:${relDoc.slice('docs/'.length).replace(/\.md$/, '').toLowerCase()}`;
    docFiles.set(id, relDoc);
    return id;
  }

  return { claudeToken, docToken, byId, docFiles };
}

// One reference: { id, hard, line }. Hard edges are what the component runs, imports or dispatches: a script or
// workflow path (.mjs .js .cjs .py .sh .ps1, cited from any file, relative imports included), an agent-type literal,
// and a /skill invoked in command position (a fenced line that starts with it, or after run, invoke, call or then).
// Every other cited path or doc, and everything in a "## Related" section, is a pointer (cites): listed with its
// file:line and reported when it leaves a copy, never followed unless asked.
function refsIn(text, fileRel, root, resolver, agentNames, skillNames) {
  const refs = [];
  const isMd = fileRel.endsWith('.md');
  let fence = false;
  let related = false;
  let table = false;
  text.split('\n').forEach((line, i) => {
    const at = i + 1;
    if (isMd && /^\s*(```|~~~)/.test(line)) fence = !fence;
    if (isMd && !fence && /^#{1,2}\s/.test(line)) related = /^##\s+Related\b/i.test(line);
    const push = (id, hard) => { if (id) refs.push({ id, hard: hard && !related, line: at }); };
    for (const m of line.matchAll(CLAUDE_PATH)) {
      const token = m[1].replace(/[.:]+$/, '').replace(/:\d+(?:-\d+)?$/, '');
      push(resolver.claudeToken(token), EXEC_PATH.test(token));
    }
    for (const m of line.matchAll(REL_PATH)) {
      const target = posix(relative(root, resolve(root, dirname(fileRel), m[1].replace(/[.:]+$/, ''))));
      if (!existsSync(join(root, target))) continue;
      if (target.startsWith('.claude/')) push(resolver.claudeToken(target.slice('.claude/'.length)), EXEC_PATH.test(target));
      else if (target.startsWith('docs/') && target.endsWith('.md')) push(resolver.docToken(target), false);
    }
    for (const m of line.matchAll(DOC_PATH)) push(resolver.docToken(`docs/${m[1]}`), false);
    for (const m of line.matchAll(AGENT_TYPE)) if (agentNames.has(m[1])) push(`agent:${m[1]}`, true);
    if (!isMd && DISPATCH_TABLE.test(line)) table = true;
    else if (table) {
      const k = TABLE_KEY.exec(line);
      if (k && agentNames.has(k[1])) push(`agent:${k[1]}`, true);
      if (line.includes('}')) table = false;
    }
    for (const m of line.matchAll(SLASH_SKILL)) {
      if (!skillNames.has(m[1])) continue;
      const lead = line.slice(0, m.index + m[0].indexOf('/'));
      const command = (fence && /^\s*`?$/.test(lead)) || INVOKE_VERB.test(lead);
      push(`skill:${m[1]}`, command);
    }
  });
  return refs;
}

function runtimeOf(texts, withTests = false) {
  const req = new Set();
  for (const [rel, text] of texts) {
    if (isTestFile(rel) && !withTests) continue;
    const ext = extname(rel);
    if (CODE_EXT.has(ext)) req.add('node');
    if (ext === '.py') req.add('python3');
    if (ext === '.sh') req.add('sh');
    if (ext === '.sh' && SH_RUNS_NODE.test(text)) req.add('node');
    if (ext === '.sh' && SH_RUNS_PYTHON.test(text)) req.add('python3');
    if (CODE_EXT.has(ext) && PLAYWRIGHT_IMPORT.test(text)) req.add('playwright');
    if (CODE_EXT.has(ext) && WORKFLOW_CALL.test(text)) req.add('Workflow tool');
    if (WORKFLOW_CITE.test(text)) req.add('Workflow tool');
    if (CRON.test(text)) req.add('CronCreate'); // adopt-scan: ignore
    for (const [name, re] of CLI_PATTERNS) if (re.test(text)) req.add(name);
  }
  return [...req].sort();
}

// What one self-test needs: the runtime of its own file plus the runtime of each code file of the component that it
// names by file name (a script it imports or spawns, such as measure-page.mjs), never the runtime of the whole
// component, which picks up CLIs named in its prose.
function testNeeds(rel, text, texts) {
  const named = texts.filter(([other]) => other !== rel && (CODE_EXT.has(extname(other)) || /\.(?:py|sh)$/.test(other))
    && text.includes(basename(other)));
  return runtimeOf([[rel, text], ...named], true).filter((r) => !CLAUDE_TOOLS.has(r));
}

function selfTestsOf(texts) {
  const cmds = [];
  for (const [rel, text] of texts) {
    const name = basename(rel);
    const ext = extname(rel);
    const push = (cmd) => cmds.push({ cmd, needs: testNeeds(rel, text, texts) });
    if (/\.test\.(?:mjs|js)$/.test(name) || name === 'selftest.mjs') push(`node ${rel}`);
    else if (/\.test\.sh$/.test(name)) push(`sh ${rel}`);
    else if (/^test_.*\.py$/.test(name)) push(`PYTHONDONTWRITEBYTECODE=1 python3 -I ${rel}`);
    else if (CODE_EXT.has(ext) && !/\/(?:lib|selftest)\//.test(rel) && SELF_TEST_FLAG.test(text)) push(`node ${rel} --self-test`);
  }
  return cmds.sort((a, b) => a.cmd.localeCompare(b.cmd)).filter((t, i, all) => i === 0 || all[i - 1].cmd !== t.cmd);
}

function customizeOf(texts) {
  const points = [];
  for (const [rel, text] of texts) {
    scannableLines(text).forEach((line, i) => {
      for (const m of line.matchAll(CUSTOMIZE)) {
        const before = line[m.index - 1];
        const after = line[m.index + m[0].length];
        if (m[0] === '[CUSTOMIZE]' && before === '`' && after === '`') continue; // a bare mention of the marker, not a placeholder. adopt-scan: ignore
        points.push({ file: rel, line: i + 1, text: tidyPurpose(m[0]).slice(0, 200), ...(isTestFile(rel) ? { in_test_file: true } : {}) });
      }
    });
  }
  return points;
}

// A hook wired through a shared runner depends on that runner: on a wiring line that names two or more hook
// scripts, the first is the runner (sh ".../py.sh" ".../file-guard.py") and the others are the hooks it runs.
const WIRING_FILES = ['.claude/settings.json', '.claude/hooks/hooks.json', 'docs/HOOKS-OPT-IN.md'];

function wiringDeps(root, comps) {
  const hookIds = new Set(comps.filter((c) => c.kind === 'hook').map((c) => c.id));
  const deps = new Map();
  for (const rel of WIRING_FILES) {
    if (!existsSync(join(root, rel))) continue;
    for (const line of readText(join(root, rel)).split('\n')) {
      const named = ([...line.matchAll(/\.claude\/hooks\/([\w-]+)\.(?:py|sh|ps1)\b/g)].map((m) => `hook:${m[1]}`).filter((id) => hookIds.has(id)));
      const [runner, ...hooks] = [...new Set(named)];
      for (const h of hooks) deps.set(h, sortUnique([...(deps.get(h) || []), runner]));
    }
  }
  return deps;
}

// ---------- build ----------

function readJson(abs, label) {
  if (!existsSync(abs)) throw new UsageError(`${label} not found: ${abs}`);
  try { return JSON.parse(readText(abs)); } catch (e) { throw new UsageError(`${label} is not valid JSON: ${e.message}`); }
}

function readPlugin(root) {
  const plugin = readJson(join(root, '.claude-plugin', 'plugin.json'), 'plugin.json');
  const marketPath = join(root, '.claude-plugin', 'marketplace.json');
  const market = existsSync(marketPath) ? readJson(marketPath, 'marketplace.json') : null;
  return {
    name: plugin.name,
    version: plugin.version,
    marketplace: market ? market.name : null,
    slug: market ? `${plugin.name}@${market.name}` : plugin.name,
  };
}

function readPacks(root) {
  const packs = readJson(join(root, PACKS_REL), 'packs.json');
  return { packs: packs.packs || {}, standalone: packs.standalone || {}, ignore: packs.ignored_references || {} };
}

export function buildCatalog(root) {
  const plugin = readPlugin(root);
  const { packs, standalone } = readPacks(root);
  const comps = discover(root);
  const resolver = makeResolver(root, comps);
  const agentNames = new Set(comps.filter((c) => c.kind === 'agent').map((c) => c.name));
  const skillNames = new Set(comps.filter((c) => c.kind === 'skill').map((c) => c.name));
  const ignore = readPacks(root).ignore;

  for (const c of comps) {
    const texts = c.paths.filter((p) => TEXT_EXT.has(extname(p))).map((p) => [p, scannableLines(readText(join(root, p))).join('\n')]);
    const refs = texts.filter(([rel]) => !isTestFile(rel)).flatMap(([rel, text]) => refsIn(text, rel, root, resolver, agentNames, skillNames).map((r) => ({ ...r, file: rel })));
    const ignored = (r) => ignore[`${c.id} -> ${r.id}`] !== undefined;
    c.depends_on = sortUnique(refs.filter((r) => r.hard && r.id !== c.id && !ignored(r)).map((r) => r.id));
    const cites = new Map();
    for (const r of refs) {
      if (r.id === c.id || ignored(r) || c.depends_on.includes(r.id)) continue;
      cites.set(r.id, [...(cites.get(r.id) || []), `${r.file}:${r.line}`]);
    }
    c.cites = [...cites].sort(([a], [b]) => a.localeCompare(b)).map(([id, at]) => ({ id, at: sortUnique(at) }));
    c.runtime_requires = runtimeOf(texts);
    c.self_tests = selfTestsOf(texts);
    c.customize = customizeOf(c.paths.filter((p) => TEXT_EXT.has(extname(p))).map((p) => [p, readText(join(root, p))]));
    c.always_loaded = c.kind === 'rule' && !parseFrontmatter(readText(join(root, c.paths[0]))).hasPaths;
    c.purpose = purposeOf(c.kind, c.kind === 'skill' ? [`${c.root}SKILL.md`] : c.paths, root);
  }
  const wired = wiringDeps(root, comps);
  for (const c of comps) if (wired.has(c.id)) c.depends_on = sortUnique([...c.depends_on, ...wired.get(c.id)]);
  // Cited docs are support files: leaves of the graph, copied only when a closure is asked to follow pointers.
  const citedDocs = sortUnique(comps.flatMap((c) => [...c.depends_on, ...c.cites.map((x) => x.id)]).filter((id) => id.startsWith('doc:')));
  for (const id of citedDocs) {
    const file = resolver.docFiles.get(id);
    comps.push({ id, kind: 'doc', name: id.slice(4), paths: [file], depends_on: [], cites: [], runtime_requires: [], self_tests: [], customize: customizeOf([[file, readText(join(root, file))]]), always_loaded: false, purpose: purposeOf('doc', [file], root) });
  }

  const packOf = new Map();
  for (const [name, p] of Object.entries(packs)) for (const m of p.members || []) packOf.set(m, [...(packOf.get(m) || []), name]);
  const components = comps.sort((a, b) => a.id.localeCompare(b.id)).map((c) => {
    const out = {
      id: c.id, kind: c.kind, name: c.name, purpose: c.purpose, paths: c.paths,
      ...(c.root ? { root: c.root } : {}),
      depends_on: c.depends_on, cites: c.cites, runtime_requires: c.runtime_requires, self_tests: c.self_tests,
      customize: c.customize, always_loaded: c.always_loaded, packs: sortUnique(packOf.get(c.id) || []),
    };
    if (standalone[c.id]) out.standalone = standalone[c.id];
    return out;
  });
  const counts = {};
  for (const c of components) counts[c.kind] = (counts[c.kind] || 0) + 1;
  return {
    $generated_by: `node ${SCRIPT_REL} build`,
    $note: 'Generated from the files on disk and packs.json. Never edit by hand: run build, then check.',
    plugin: { name: plugin.name, version: plugin.version },
    counts,
    packs,
    standalone,
    ignored_references: ignore,
    not_cataloged: NOT_CATALOGED,
    components,
  };
}

// ---------- closure ----------

function expandSelectors(catalog, selectors) {
  const ids = new Set(catalog.components.map((c) => c.id));
  const out = [];
  const unknown = [];
  const seenPacks = new Set();
  const addPack = (name) => {
    if (seenPacks.has(name)) return;
    seenPacks.add(name);
    const pack = catalog.packs[name];
    if (!pack) { unknown.push(`pack:${name}`); return; }
    for (const r of pack.requires_packs || []) addPack(r);
    out.push(...(pack.members || []));
  };
  for (const s of selectors) {
    if (s.startsWith('pack:')) addPack(s.slice(5));
    else if (ids.has(s)) out.push(s);
    else unknown.push(s);
  }
  return { start: out, unknown, packs: [...seenPacks] };
}

// The closure follows depends_on; with withCites it also follows every pointer (the literal reference closure).
// leaving lists each pointer from a component in the closure to one outside it, with file:line.
export function closureOf(catalog, selectors, withCites = false) {
  const byId = new Map(catalog.components.map((c) => [c.id, c]));
  const { start, unknown, packs } = expandSelectors(catalog, selectors);
  const seen = new Set();
  const missing = new Set();
  const queue = [...start];
  while (queue.length) {
    const id = queue.shift();
    if (seen.has(id)) continue; // a cycle or a shared dependency ends here
    const comp = byId.get(id);
    if (!comp) { missing.add(id); continue; }
    seen.add(id);
    queue.push(...comp.depends_on, ...(withCites ? comp.cites.map((x) => x.id) : []));
  }
  const ids = [...seen].sort();
  const files = sortUnique(ids.flatMap((id) => byId.get(id).paths));
  const leaving = ids.flatMap((id) => byId.get(id).cites.filter((x) => !seen.has(x.id)).flatMap((x) => x.at.map((at) => ({ at, from: id, to: x.id }))))
    .sort((a, b) => a.at.localeCompare(b.at, 'en', { numeric: true }) || a.to.localeCompare(b.to));
  return { ids, files, unknown, missing: [...missing].sort(), packs, leaving };
}

// ---------- check ----------

function checkCatalog(root) {
  const fresh = buildCatalog(root);
  const failures = [];
  const catPath = join(root, CATALOG_REL);
  if (!existsSync(catPath)) failures.push(`${CATALOG_REL} is missing: run build`);
  else if (readText(catPath) !== stableJson(fresh)) failures.push(`${CATALOG_REL} is stale: run build`);
  const ids = new Set(fresh.components.map((c) => c.id));
  for (const c of fresh.components) for (const d of c.depends_on) if (!ids.has(d)) failures.push(`${c.id} depends on ${d}, which is not in the catalog`);
  for (const c of fresh.components) for (const x of c.cites) if (!ids.has(x.id)) failures.push(`${c.id} cites ${x.id} at ${x.at.join(', ')}, which is not in the catalog`);
  for (const key of Object.keys(fresh.ignored_references)) {
    const [from] = key.split(' -> ');
    if (!ids.has(from)) failures.push(`ignored_references names ${key}, but ${from} is not in the catalog`);
  }
  for (const [name, p] of Object.entries(fresh.packs)) {
    if (typeof p.description !== 'string' || !p.description) failures.push(`pack ${name} has no description`);
    for (const m of p.members || []) if (!ids.has(m)) failures.push(`pack ${name} lists ${m}, which is not in the catalog`);
    for (const r of p.requires_packs || []) if (!fresh.packs[r]) failures.push(`pack ${name} requires pack ${r}, which does not exist`);
  }
  for (const id of Object.keys(fresh.standalone)) if (!ids.has(id)) failures.push(`standalone lists ${id}, which is not in the catalog`);
  for (const c of fresh.components) {
    if (c.kind !== 'doc' && c.packs.length === 0 && !c.standalone) failures.push(`${c.id} is in no pack and not listed as standalone`);
  }
  const docsPath = join(root, DOCS_REL);
  if (!existsSync(docsPath)) failures.push(`${DOCS_REL} is missing: run docs`);
  else if (readText(docsPath) !== renderDocs(fresh)) failures.push(`${DOCS_REL} is stale: run build, then docs`);
  return { fresh, failures };
}

// ---------- docs ----------

const cell = (s) => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
const short = (s, n = 140) => (s.length > n ? `${s.slice(0, n - 3).replace(/\s+\S*$/, '')}...` : s);

export function renderDocs(catalog) {
  const byId = new Map(catalog.components.map((c) => [c.id, c]));
  const L = [];
  const counts = Object.entries(catalog.counts).map(([k, v]) => `${v} ${k}`).join(', ');
  L.push('# Component catalog', '');
  L.push(`Generated by \`node ${SCRIPT_REL} docs\` from \`${CATALOG_REL}\`. Do not edit by hand: change the components or \`${PACKS_REL}\`, then run \`build\` and \`docs\`, and \`check\` to confirm.`, '');
  L.push(`Kit: \`${catalog.plugin.name}\` version ${catalog.plugin.version}. ${catalog.components.length} components: ${counts}.`, '');
  L.push('How to read it:', '');
  L.push('- **Depends on** is derived, not declared, and holds what the component runs, imports or dispatches: a script or workflow path it cites (relative imports included), an agent named as an agent type (`agentType`, `subagent_type`) or as a key of a dispatch table a script marks with `adopt-scan: dispatch-keys`, a skill invoked as `/name` in command position, and the shared hook runner a hook is wired through. A copy follows these edges.'); // adopt-scan: ignore
  L.push('- **Points to** counts the other references: Markdown paths to agents, rules, standards, skill references and `docs/` files, and every link in a `## Related` section. A copy does not follow them; it lists each one that leaves the copied set, with file and line, so you can add the target or edit the pointer. `--with-cites` follows them too.');
  L.push('- **Runtime** lists what the component needs to run: `node`, `python3`, `sh`, `playwright`, the Workflow tool, CronCreate, or an external CLI it names.'); // adopt-scan: ignore
  L.push('- **Customize** counts the `CUSTOMIZE` placeholders in its files outside test and fixture files; `copy` prints each one with its file and line, and lists those inside test and fixture files separately.');
  L.push('- A copy takes the whole closure: the members, every pack they require, and everything they depend on, transitively.', '');
  L.push('## Packs', '');
  L.push('| Pack | Requires | Members | Closure | Description |', '|---|---|---|---|---|');
  for (const [name, p] of Object.entries(catalog.packs)) {
    const cl = closureOf(catalog, [`pack:${name}`]);
    const all = closureOf(catalog, [`pack:${name}`], true);
    L.push(`| \`${name}\` | ${(p.requires_packs || []).map((r) => `\`${r}\``).join(', ') || 'none'} | ${(p.members || []).length} | ${cl.ids.length} components, ${cl.files.length} files (${all.ids.length} with pointers) | ${cell(p.description)} |`);
  }
  L.push('');
  const row = (c) => `| \`${c.id}\` | ${cell(short(c.purpose))} | ${c.depends_on.map((d) => `\`${d}\``).join(', ') || 'none'} | ${c.runtime_requires.join(', ') || 'none'} | ${c.customize.filter((p) => !p.in_test_file).length} | ${c.cites.length} |`;
  for (const [name, p] of Object.entries(catalog.packs)) {
    L.push(`## Pack: ${name}`, '', cell(p.description), '');
    L.push(`Requires: ${(p.requires_packs || []).map((r) => `\`pack:${r}\``).join(', ') || 'no other pack'}. Copy it with \`node ${SCRIPT_REL} copy <target> pack:${name} --dry-run\` first.`, '');
    L.push('| Component | Purpose | Depends on | Runtime | Customize | Points to |', '|---|---|---|---|---|---|');
    for (const m of p.members || []) if (byId.has(m)) L.push(row(byId.get(m)));
    L.push('');
  }
  const solo = Object.entries(catalog.standalone);
  if (solo.length) {
    L.push('## Standalone', '', 'In no pack, on purpose. Copy one by its id.', '');
    L.push('| Component | Why standalone | Purpose |', '|---|---|---|');
    for (const [id, why] of solo) if (byId.has(id)) L.push(`| \`${id}\` | ${cell(why)} | ${cell(short(byId.get(id).purpose))} |`);
    L.push('');
  }
  L.push('## Not cataloged', '', '| Path | Why |', '|---|---|');
  for (const n of catalog.not_cataloged) L.push(`| \`${n.path}\` | ${cell(n.reason)} |`);
  L.push('');
  L.push('## Component index', '');
  L.push('| Id | Kind | Files | Packs | Always loaded | Self-tests |', '|---|---|---|---|---|---|');
  for (const c of catalog.components) {
    const where = c.root ? `\`${c.root}\` (${c.paths.length} files)` : c.paths.map((p) => `\`${p}\``).join(', ');
    const packs = c.packs.join(', ') || (c.standalone ? 'standalone' : c.kind === 'doc' ? 'support doc' : 'none');
    L.push(`| \`${c.id}\` | ${c.kind} | ${where} | ${packs} | ${c.always_loaded ? 'yes' : 'no'} | ${c.self_tests.length} |`);
  }
  L.push('');
  return L.join('\n');
}

// ---------- copy ----------

function onPath(cmd) {
  for (const dir of (process.env.PATH || '').split(delimiter)) {
    if (!dir) continue;
    try { accessSync(join(dir, cmd), constants.X_OK); return true; } catch { /* keep looking */ }
  }
  return false;
}

function runtimeStatus(req, target) {
  if (CLAUDE_TOOLS.has(req)) return 'a Claude Code tool: confirm it is available in your session';
  if (req === 'playwright') {
    try { createRequire(join(target, 'package.json')).resolve('playwright'); return 'found in the target project'; } catch { return 'NOT FOUND from the target project (npm i -D playwright, or set NODE_PATH)'; }
  }
  if (req === 'knip' && existsSync(join(target, 'node_modules', '.bin', 'knip'))) return 'found in the target node_modules';
  return onPath(req) ? 'found on PATH' : 'NOT FOUND on PATH';
}

function copyClosure(root, target, selectors, dryRun, withCites) {
  if (!existsSync(target) || !statSync(target).isDirectory()) throw new UsageError(`target is not a folder: ${target}`);
  if (resolve(target) === resolve(root)) throw new UsageError('target is the kit itself');
  const catalog = buildCatalog(root);
  const cl = closureOf(catalog, selectors, withCites);
  if (cl.unknown.length) throw new UsageError(`unknown id or pack: ${cl.unknown.join(', ')}`);
  const plugin = readPlugin(root);
  const out = [];
  const say = (...lines) => out.push(...lines);
  say(`kit ${plugin.name} ${plugin.version} at ${root}`);
  say(`${dryRun ? 'dry run: nothing is written' : 'copy'} into ${resolve(target)}`);
  say(`closure: ${cl.ids.length} components, ${cl.files.length} files${cl.missing.length ? `, ${cl.missing.length} missing ids (run check)` : ''}`);
  let conflicts = 0;
  for (const rel of cl.files) {
    const src = join(root, rel);
    const dst = join(target, rel);
    if (existsSync(dst)) {
      if (readFileSync(dst).equals(readFileSync(src))) say(`SAME      ${rel}`);
      else { conflicts += 1; say(`CONFLICT  ${rel}  (exists and differs: not written; diff it and decide)`); }
      continue;
    }
    if (!dryRun) { mkdirSync(dirname(dst), { recursive: true }); writeFileSync(dst, readFileSync(src), { mode: statSync(src).mode }); }
    say(`${dryRun ? 'WOULD COPY' : 'COPIED   '} ${rel}`);
  }
  const byId = new Map(catalog.components.map((c) => [c.id, c]));
  const comps = cl.ids.map((id) => byId.get(id));
  const points = comps.flatMap((c) => c.customize).sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
  const walk = points.filter((p) => !p.in_test_file);
  const inTests = points.filter((p) => p.in_test_file);
  say('', `CUSTOMIZE points in the closure: ${walk.length}`);
  for (const p of walk) say(`  ${p.file}:${p.line}: ${p.text}`);
  say('', `CUSTOMIZE points in test and fixture files: ${inTests.length} (often planted test data; change one only if it is a real setting)`);
  for (const p of inTests) say(`  ${p.file}:${p.line}: ${p.text}`);
  const reqs = sortUnique(comps.flatMap((c) => c.runtime_requires));
  say('', `runtime requirements: ${reqs.length}`);
  for (const r of reqs) say(`  ${r}: ${runtimeStatus(r, target)} (needed by ${comps.filter((c) => c.runtime_requires.includes(r)).map((c) => c.id).join(', ')})`);
  const tests = comps.flatMap((c) => c.self_tests.map((t) => ({ ...t, id: c.id })));
  say('', `self-tests in the closure: ${tests.length} (run from the target root)`);
  for (const t of tests) say(`  ${t.cmd}${t.needs.length ? `   [needs ${t.needs.join(', ')}]` : ''}`);
  say('', `pointers that leave the copied set: ${cl.leaving.length} (add the target by id, or edit the pointer; --with-cites copies them all)`);
  for (const x of cl.leaving) say(`  ${x.at} -> ${x.to}`);
  const hooks = comps.filter((c) => c.kind === 'hook');
  const always = comps.filter((c) => c.always_loaded);
  say('', 'manual steps (nothing is merged for you):');
  if (hooks.length) say(`  - register each hook in .claude/settings.json by hand (snippets in the kit's docs/HOOKS-OPT-IN.md and the kit's own .claude/settings.json): ${hooks.map((h) => h.id).join(', ')}`);
  if (always.length) say(`  - ${always.length} rules load into every session (no paths: frontmatter); keep the set small: ${always.map((r) => r.id).join(', ')}`);
  say('  - list the copied agents and skills in your CLAUDE.md if it keeps such a list');
  if (conflicts) say('', `${conflicts} CONFLICT(s): those files were not written. Diff each one against the kit copy and decide by hand.`);
  process.stdout.write(`${out.join('\n')}\n`);
  return conflicts ? 1 : 0;
}

// ---------- CLI ----------

function parseArgs(argv) {
  const args = { root: DEFAULT_ROOT, dryRun: false, withCites: false, rest: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--root') {
      if (!argv[i + 1]) throw new UsageError('--root needs a folder');
      args.root = resolve(argv[i += 1]);
    } else if (a === '--dry-run') args.dryRun = true;
    else if (a === '--with-cites') args.withCites = true;
    else if (a === '--self-test') args.selfTest = true;
    else if (a.startsWith('--')) throw new UsageError(`unknown flag ${a}`);
    else args.rest.push(a);
  }
  return args;
}

const USAGE = `usage: catalogue.mjs [--root <kit>] build | check | docs | info | closure <id|pack:name>... [--with-cites] | copy <target> <id|pack:name>... [--dry-run] [--with-cites] | --self-test`;

function main(argv) {
  const args = parseArgs(argv);
  if (args.selfTest) return selfTest();
  const [cmd, ...rest] = args.rest;
  const root = args.root;
  switch (cmd) {
    case 'build': {
      const cat = buildCatalog(root);
      writeFileSync(join(root, CATALOG_REL), stableJson(cat));
      const ids = new Set(cat.components.map((c) => c.id));
      const missing = cat.components.flatMap((c) => c.depends_on.filter((d) => !ids.has(d)).map((d) => `${c.id} -> ${d}`));
      process.stdout.write(`wrote ${CATALOG_REL}: ${cat.components.length} components (${Object.entries(cat.counts).map(([k, v]) => `${v} ${k}`).join(', ')}), ${Object.keys(cat.packs).length} packs\n`);
      for (const m of missing) process.stdout.write(`WARN missing dependency ${m}\n`);
      return 0;
    }
    case 'check': {
      const { fresh, failures } = checkCatalog(root);
      for (const f of failures) process.stderr.write(`FAIL ${f}\n`);
      process.stdout.write(failures.length ? `check: ${failures.length} failure(s)\n` : `check: PASS (${fresh.components.length} components, ${Object.keys(fresh.packs).length} packs, catalog and docs current)\n`);
      return failures.length ? 1 : 0;
    }
    case 'closure': {
      if (!rest.length) throw new UsageError('closure needs at least one id or pack:name');
      const cl = closureOf(buildCatalog(root), rest, args.withCites);
      if (cl.unknown.length) throw new UsageError(`unknown id or pack: ${cl.unknown.join(', ')}`);
      process.stdout.write(`closure of ${rest.join(' ')}${cl.packs.length ? ` (packs: ${cl.packs.join(', ')})` : ''}: ${cl.ids.length} components, ${cl.files.length} files\n`);
      process.stdout.write('ids:\n');
      for (const id of cl.ids) process.stdout.write(`  ${id}\n`);
      process.stdout.write('files:\n');
      for (const f of cl.files) process.stdout.write(`  ${f}\n`);
      process.stdout.write(`pointers that leave the closure: ${cl.leaving.length}${args.withCites ? '' : ' (not followed; --with-cites follows them)'}\n`);
      for (const x of cl.leaving) process.stdout.write(`  ${x.at} -> ${x.to}\n`);
      for (const m of cl.missing) process.stdout.write(`MISSING ${m}\n`);
      return cl.missing.length ? 1 : 0;
    }
    case 'copy': {
      const [target, ...sel] = rest;
      if (!target || !sel.length) throw new UsageError('copy needs a target folder and at least one id or pack:name');
      return copyClosure(root, resolve(target), sel, args.dryRun, args.withCites);
    }
    case 'docs': {
      const catPath = join(root, CATALOG_REL);
      const cat = readJson(catPath, CATALOG_REL);
      mkdirSync(join(root, 'docs'), { recursive: true });
      writeFileSync(join(root, DOCS_REL), renderDocs(cat));
      process.stdout.write(`wrote ${DOCS_REL} from ${CATALOG_REL}: ${Object.keys(cat.packs).length} packs, ${cat.components.length} components\n`);
      return 0;
    }
    case 'info': {
      const p = readPlugin(root);
      process.stdout.write(`kit root: ${root}\nplugin: ${p.name} ${p.version}\ninstall: claude plugin install ${p.slug}\n`);
      return 0;
    }
    default:
      throw new UsageError(USAGE);
  }
}

// ---------- self-test ----------
// adopt-scan: off

function selfTest() {
  const base = process.env.ADOPT_TEST_TMP && isAbsolute(process.env.ADOPT_TEST_TMP) ? process.env.ADOPT_TEST_TMP : tmpdir();
  mkdirSync(base, { recursive: true });
  const dir = mkdtempSync(join(base, 'adopt-selftest-'));
  const results = [];
  const record = (label, ok, detail = '') => {
    results.push(ok);
    process.stdout.write(`${ok ? 'ok  ' : 'FAIL'} ${label}${ok ? '' : `: ${String(detail).slice(0, 400)}`}\n`);
  };
  const run = (...argv) => spawnSync(process.execPath, [SELF, ...argv], { encoding: 'utf8' });
  const put = (root, rel, text) => { mkdirSync(dirname(join(root, rel)), { recursive: true }); writeFileSync(join(root, rel), text); };
  const kit = join(dir, 'kit with space');
  const D = '.claude';
  const md = (name, desc, body) => `---\nname: ${name}\ndescription: ${desc}\n---\n\n# ${name}\n\n${body}\n`;

  put(kit, '.claude-plugin/plugin.json', JSON.stringify({ name: 'fixture-kit-renamed', version: '9.9.9' }));
  put(kit, '.claude-plugin/marketplace.json', JSON.stringify({ name: 'fixture-market', plugins: [{ name: 'fixture-kit-renamed' }] }));
  put(kit, `${D}/agents/alpha.md`, md('alpha', 'Alpha agent.', `Follow ${D}/rules/gamma.md. Dispatch with agentType: 'beta'.`));
  put(kit, `${D}/agents/beta.md`, md('beta', 'Beta agent.', `Hands back with agentType: 'alpha' (a cycle).`).replace(/\n/g, '\r\n')); // a CRLF working copy
  put(kit, `${D}/skills/one/SKILL.md`, md('one', 'Skill one does the first thing.', `Run \`/two\` first, then dispatch subagent_type: "alpha". Read ${D}/agents/beta.md and docs/GUIDE.md.\nSet [CUSTOMIZE: your test command] here.\nAlso set \`[CUSTOMIZE: inline placeholder]\`; a bare \`[CUSTOMIZE]\` is only a mention.\n\n\`\`\`\ngh pr create --fill\n\`\`\`\n\n## Related\n\n- \`/three\`, a see-also skill`));
  put(kit, `${D}/skills/one/scripts/run.mjs`, `#!/usr/bin/env node\n// run.mjs: does one thing.\nif (process.argv[2] === '--self-test') console.log('ok');\n// mention only: kubectl is not run here\n`);
  put(kit, `${D}/skills/one/scripts/selftest/plant.mjs`, `// planted test data: ${D}/skills/ghost-in-a-test/SKILL.md and agentType: 'beta'\n// planted [CUSTOMIZE: planted value]\n`);
  put(kit, `${D}/skills/two/SKILL.md`, md('two', 'Skill two.', 'Plain.'));
  put(kit, `${D}/skills/two/scripts/tool.py`, '#!/usr/bin/env python3\n"""tool.py: the second tool."""\n');
  put(kit, `${D}/skills/two/scripts/tests/clock.test.sh`, '#!/bin/sh\nms() { node -e "process.stdout.write(String(Date.now()))"; }\nms\n');
  put(kit, `${D}/skills/three/SKILL.md`, md('three', 'Skill three, a leaf.', 'Prose naming adopt-scan: off and adopt-scan: on mid-line is scanned, so run \`/two\` counts.\nThen run \`/one\` here. <!-- adopt-scan: ignore -->'));
  put(kit, `${D}/rules/gamma.md`, '# Gamma rule\n\nAlways loaded.\n');
  put(kit, `${D}/rules/delta.md`, '---\r\npaths:\r\n  - "**/*.ts"\r\n---\r\n\r\n# Delta rule\r\n'); // CRLF: paths: must still be read
  put(kit, `${D}/hooks/guard.py`, '#!/usr/bin/env python3\n"""guard.py: blocks one thing."""\n');
  put(kit, `${D}/hooks/tests/test_guard.py`, `"""Acceptance table for ${D}/hooks/guard.py."""\n`);
  put(kit, `${D}/hooks/run.sh`, '#!/usr/bin/env sh\n# run.sh: the shared runner.\n');
  put(kit, `${D}/settings.json`, JSON.stringify({ hooks: { Stop: [{ hooks: [{ type: 'command', command: `sh "$CLAUDE_PROJECT_DIR/${D}/hooks/run.sh" "$CLAUDE_PROJECT_DIR/${D}/hooks/guard.py"` }] }] } }, null, 1));
  put(kit, `${D}/workflows/flow.js`, `// flow.js: a two-step workflow.\nphase('Plan');\nconst r = await agent('plan it, then node ${D}/skills/one/scripts/run.mjs', { label: 'p' });\n// schedule with CronCreate\nconst SEATS = { // adopt-scan: dispatch-keys\n  'beta': 'opus',\n  'not-an-agent': 'opus',\n}\n`);
  put(kit, 'docs/GUIDE.md', '# Guide\n\nHow to use the fixture.\n');
  const packs = {
    packs: {
      base: { description: 'The base pack.', requires_packs: [], members: ['agent:alpha', 'skill:one'] },
      extra: { description: 'Extras on top of base.', requires_packs: ['base'], members: ['skill:three', 'rule:delta', 'hook:guard', 'workflow:flow'] },
    },
    standalone: { 'agent:beta': 'reached through alpha', 'skill:two': 'reached through one', 'rule:gamma': 'pointed to by alpha', 'hook:run': 'reached through guard' },
  };
  put(kit, PACKS_REL, JSON.stringify(packs, null, 2));

  const build = run('--root', kit, 'build');
  record('build on a fixture kit (path with a space) exits 0', build.status === 0, build.stderr || build.stdout);
  const cat = JSON.parse(readFileSync(join(kit, CATALOG_REL), 'utf8'));
  const get = (id) => cat.components.find((c) => c.id === id) || {};
  const ids = (xs) => JSON.stringify((xs || []).map((x) => (typeof x === 'string' ? x : x.id)));
  record('build reads the plugin name from plugin.json at run time', cat.plugin.name === 'fixture-kit-renamed', cat.plugin.name);
  const wantIds = ['agent:alpha', 'agent:beta', 'doc:guide', 'hook:guard', 'hook:run', 'rule:delta', 'rule:gamma', 'skill:one', 'skill:three', 'skill:two', 'workflow:flow'];
  record('build finds every component and the cited doc', ids(cat.components) === JSON.stringify(wantIds), ids(cat.components));
  record('an agentType literal is a dependency; a prose rule path is a pointer', ids(get('agent:alpha').depends_on) === '["agent:beta"]' && ids(get('agent:alpha').cites) === '["rule:gamma"]', JSON.stringify([get('agent:alpha').depends_on, get('agent:alpha').cites]));
  record('a /skill run and a subagent_type literal are dependencies', ids(get('skill:one').depends_on) === '["agent:alpha","skill:two"]', get('skill:one').depends_on);
  record('prose paths and ## Related links are pointers with file:line', ids(get('skill:one').cites) === '["agent:beta","doc:guide","skill:three"]' && get('skill:one').cites[0].at[0] === `${D}/skills/one/SKILL.md:8`, JSON.stringify(get('skill:one').cites));
  record('a script path cited by a workflow and a dispatch-table key naming an agent are dependencies', ids(get('workflow:flow').depends_on) === '["agent:beta","skill:one"]', get('workflow:flow').depends_on);
  record('a CRLF agent file still yields its frontmatter description as purpose', get('agent:beta').purpose === 'Beta agent.', get('agent:beta').purpose);
  record('planted names in a test file are not references', !JSON.stringify(cat).includes('ghost-in-a-test'), 'the planted test path was read');
  record('runtime: node from a script, gh from a command line, a prose kubectl ignored', ids(get('skill:one').runtime_requires) === '["gh","node"]', get('skill:one').runtime_requires);
  record('runtime: python3 from a .py script', ids(get('skill:two').runtime_requires) === '["python3"]', get('skill:two').runtime_requires);
  record('runtime: the Workflow tool and CronCreate from a workflow script', ids(get('workflow:flow').runtime_requires) === '["CronCreate","Workflow tool","node"]', get('workflow:flow').runtime_requires);
  record('a rule without paths: is always loaded, one with paths: is not', get('rule:gamma').always_loaded === true && get('rule:delta').always_loaded === false);
  const cz = (get('skill:one').customize || []).filter((p) => !p.in_test_file);
  const czTest = (get('skill:one').customize || []).filter((p) => p.in_test_file);
  record('a placeholder in a test file is kept and marked in_test_file', czTest.length === 1 && czTest[0].line === 2, JSON.stringify(czTest));
  record('a CUSTOMIZE placeholder is listed with file:line, inline code included', cz.length === 2 && cz[0].file === `${D}/skills/one/SKILL.md` && cz[0].line === 9 && cz[1].line === 10 && cz[1].text === '[CUSTOMIZE: inline placeholder]', JSON.stringify(cz));
  record('a bare [CUSTOMIZE] mention in inline code is not a placeholder', !cz.some((p) => p.text === '[CUSTOMIZE]'), JSON.stringify(cz));
  record('a pragma counts only at the end of its line', ids(get('skill:three').depends_on) === '["skill:two"]', get('skill:three').depends_on);
  record('a hook carries its test file', (get('hook:guard').paths || []).includes(`${D}/hooks/tests/test_guard.py`), get('hook:guard').paths);
  record('a hook wired through a shared runner depends on the runner', ids(get('hook:guard').depends_on) === '["hook:run"]', get('hook:guard').depends_on);
  record('self-tests are derived from a --self-test flag and a test file', JSON.stringify((get('skill:one').self_tests || []).map((t) => t.cmd)) === JSON.stringify([`node ${D}/skills/one/scripts/run.mjs --self-test`]) && (get('hook:guard').self_tests || []).length === 1, JSON.stringify(get('skill:one').self_tests));
  record('a self-test needs only what its own file runs, not a CLI named elsewhere in the component', JSON.stringify((get('skill:one').self_tests || [])[0]?.needs) === '["node"]' && JSON.stringify((get('hook:guard').self_tests || [])[0]?.needs) === '["python3"]', JSON.stringify([get('skill:one').self_tests, get('hook:guard').self_tests]));
  record('a shell self-test that runs node inside a function needs sh and node', JSON.stringify((get('skill:two').self_tests || []).find((t) => t.cmd.endsWith('clock.test.sh'))?.needs) === '["node","sh"]', JSON.stringify(get('skill:two').self_tests));
  record('packs are recorded per component', ids(get('skill:one').packs) === '["base"]' && get('agent:beta').standalone === 'reached through alpha');

  const docs = run('--root', kit, 'docs');
  record('docs writes docs/CATALOGUE.md', docs.status === 0 && readFileSync(join(kit, DOCS_REL), 'utf8').includes('## Pack: extra'), docs.stderr);
  let ck = run('--root', kit, 'check');
  record('check passes on a fresh catalog', ck.status === 0, ck.stderr);

  put(kit, `${D}/skills/three/SKILL.md`, md('three', 'Skill three, a leaf, edited.', 'Leaf.'));
  ck = run('--root', kit, 'check');
  record('check fails on a stale catalog (red)', ck.status === 1 && ck.stderr.includes(`${CATALOG_REL} is stale`), ck.stderr);
  run('--root', kit, 'build'); run('--root', kit, 'docs');
  ck = run('--root', kit, 'check');
  record('check passes again after build and docs', ck.status === 0, ck.stderr);

  put(kit, `${D}/agents/beta.md`, md('beta', 'Beta agent.', `Hands back with agentType: 'alpha'. Runs node ${D}/skills/ghost/scripts/x.mjs and reads ${D}/rules/phantom.md.`));
  const b2 = run('--root', kit, 'build'); run('--root', kit, 'docs');
  ck = run('--root', kit, 'check');
  record('build warns on a missing dependency', b2.stdout.includes('WARN missing dependency agent:beta -> skill:ghost'), b2.stdout);
  record('check fails on a missing dependency (red)', ck.status === 1 && ck.stderr.includes('agent:beta depends on skill:ghost'), ck.stderr);
  record('check fails on a dangling pointer (red)', ck.stderr.includes(`agent:beta cites rule:phantom at ${D}/agents/beta.md:8`), ck.stderr);
  const withIgnore = JSON.parse(JSON.stringify(packs));
  withIgnore.ignored_references = { 'agent:beta -> skill:ghost': 'fixture', 'agent:beta -> rule:phantom': 'fixture' };
  put(kit, PACKS_REL, JSON.stringify(withIgnore, null, 2));
  run('--root', kit, 'build'); run('--root', kit, 'docs');
  ck = run('--root', kit, 'check');
  record('an ignored_references entry with a reason clears a known dangling reference', ck.status === 0, ck.stderr);
  put(kit, `${D}/agents/beta.md`, md('beta', 'Beta agent.', `Hands back with agentType: 'alpha' (a cycle).`));

  const badPacks = JSON.parse(JSON.stringify(packs));
  badPacks.packs.base.members.push('skill:nowhere');
  put(kit, PACKS_REL, JSON.stringify(badPacks, null, 2));
  run('--root', kit, 'build'); run('--root', kit, 'docs');
  ck = run('--root', kit, 'check');
  record('check fails on an unknown pack member (red)', ck.status === 1 && ck.stderr.includes('pack base lists skill:nowhere'), ck.stderr);
  const unplaced = JSON.parse(JSON.stringify(packs));
  delete unplaced.standalone['skill:two'];
  put(kit, PACKS_REL, JSON.stringify(unplaced, null, 2));
  run('--root', kit, 'build'); run('--root', kit, 'docs');
  ck = run('--root', kit, 'check');
  record('check fails on a component in no pack (red)', ck.status === 1 && ck.stderr.includes('skill:two is in no pack'), ck.stderr);
  put(kit, PACKS_REL, JSON.stringify(packs, null, 2));
  run('--root', kit, 'build'); run('--root', kit, 'docs');
  writeFileSync(join(kit, DOCS_REL), `${readFileSync(join(kit, DOCS_REL), 'utf8')}hand edit\n`);
  ck = run('--root', kit, 'check');
  record('check fails on hand-edited docs (red)', ck.status === 1 && ck.stderr.includes(`${DOCS_REL} is stale`), ck.stderr);
  run('--root', kit, 'docs');
  ck = run('--root', kit, 'check');
  record('check passes on the restored fixture', ck.status === 0, ck.stderr);

  const idsOf = (out) => (out.split('files:')[0].match(/^ {2}\S+$/gm) || []).map((s) => s.trim());
  const cl = run('--root', kit, 'closure', 'pack:extra');
  record('closure of a pack takes its required pack and the transitive dependencies', cl.status === 0 && JSON.stringify(idsOf(cl.stdout)) === JSON.stringify(['agent:alpha', 'agent:beta', 'hook:guard', 'hook:run', 'rule:delta', 'skill:one', 'skill:three', 'skill:two', 'workflow:flow']), cl.stdout);
  record('closure lists the files and each pointer that leaves it', cl.stdout.includes(`  ${D}/hooks/tests/test_guard.py`) && cl.stdout.includes(`  ${D}/agents/alpha.md:8 -> rule:gamma`) && cl.stdout.includes(`  ${D}/skills/one/SKILL.md:8 -> doc:guide`), cl.stdout);
  const clAll = run('--root', kit, 'closure', 'pack:extra', '--with-cites');
  record('closure --with-cites follows the pointers too', clAll.status === 0 && idsOf(clAll.stdout).includes('rule:gamma') && idsOf(clAll.stdout).includes('doc:guide') && clAll.stdout.includes('pointers that leave the closure: 0'), clAll.stdout);
  const cl2 = run('--root', kit, 'closure', 'agent:beta');
  record('closure ends on a cycle (alpha and beta dispatch each other)', cl2.status === 0 && cl2.stdout.includes(': 2 components'), cl2.stdout);
  const cl3 = run('--root', kit, 'closure', 'skill:absent');
  record('closure of an unknown id is a usage error', cl3.status === 2, cl3.stderr);

  const target = join(dir, 'target project');
  put(target, `${D}/rules/delta.md`, '# Our own delta rule\n');
  put(target, `${D}/agents/beta.md`, readFileSync(join(kit, `${D}/agents/beta.md`), 'utf8'));
  const before = walkFiles(target).length;
  const dry = run('--root', kit, 'copy', target, 'pack:extra', '--dry-run');
  record('copy --dry-run reports a CONFLICT and exits 1', dry.status === 1 && dry.stdout.includes(`CONFLICT  ${D}/rules/delta.md`), dry.stdout);
  record('copy --dry-run reports an identical file as SAME', dry.stdout.includes(`SAME      ${D}/agents/beta.md`), dry.stdout);
  record('copy --dry-run writes nothing', walkFiles(target).length === before, walkFiles(target).length);
  record('copy prints each CUSTOMIZE point with file:line', dry.stdout.includes(`  ${D}/skills/one/SKILL.md:9: [CUSTOMIZE: your test command]`), dry.stdout);
  record('copy prints each section header with its count', ['CUSTOMIZE points in the closure: 2', 'CUSTOMIZE points in test and fixture files: 1', 'runtime requirements: 6', 'self-tests in the closure: 3', 'pointers that leave the copied set: 2', 'manual steps (nothing is merged for you):', '1 CONFLICT(s)'].every((h) => dry.stdout.includes(h)), dry.stdout);
  record('copy prints runtime requirements, pointers left out and hook wiring', dry.stdout.includes('  python3: ') && dry.stdout.includes('  Workflow tool: a Claude Code tool') && dry.stdout.includes(`  ${D}/agents/alpha.md:8 -> rule:gamma`) && dry.stdout.includes('register each hook'), dry.stdout);
  const real = run('--root', kit, 'copy', target, 'pack:extra');
  record('copy writes the closure and exits 1 on the conflict', real.status === 1 && existsSync(join(target, `${D}/skills/one/scripts/run.mjs`)) && existsSync(join(target, `${D}/skills/one/scripts/selftest/plant.mjs`)), real.stdout);
  record('copy does not copy a pointer target', !existsSync(join(target, `${D}/rules/gamma.md`)) && !existsSync(join(target, 'docs/GUIDE.md')));
  record('copy never overwrites an existing file', readFileSync(join(target, `${D}/rules/delta.md`), 'utf8') === '# Our own delta rule\n');
  const clean = join(dir, 'clean target');
  mkdirSync(clean, { recursive: true });
  const ok = run('--root', kit, 'copy', clean, 'skill:one', '--with-cites');
  record('copy --with-cites into a clean project exits 0 and copies every file', ok.status === 0 && ['agents/alpha.md', 'agents/beta.md', 'rules/gamma.md', 'skills/two/scripts/tool.py'].every((f) => existsSync(join(clean, D, f))) && existsSync(join(clean, 'docs/GUIDE.md')), ok.stdout);
  const again = run('--root', kit, 'copy', clean, 'skill:one', '--with-cites');
  record('a second copy finds every file SAME and exits 0', again.status === 0 && !again.stdout.includes('COPIED') && again.stdout.includes('SAME'), again.stdout);

  const info = run('--root', kit, 'info');
  record('info reads the install slug from plugin.json and marketplace.json', info.status === 0 && info.stdout.includes('claude plugin install fixture-kit-renamed@fixture-market'), info.stdout);
  record('an unknown subcommand is a usage error', run('--root', kit, 'nope').status === 2);
  record('copy without a selector is a usage error', run('--root', kit, 'copy', clean).status === 2);

  rmSync(dir, { recursive: true, force: true });
  const passed = results.filter(Boolean).length;
  process.stdout.write(`${passed} of ${results.length} self-test checks passed\n`);
  return passed === results.length ? 0 : 1;
}
// adopt-scan: on

try {
  process.exitCode = main(process.argv.slice(2));
} catch (error) {
  if (!(error instanceof UsageError)) throw error;
  process.stderr.write(`USAGE ${error.message}\n`);
  process.exitCode = 2;
}
