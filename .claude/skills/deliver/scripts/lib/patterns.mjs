// Banned patterns for `standards.mjs scan` (rubric criteria 3, 4 and 6; lesson L-002).
// Each regex is assembled from fragments so this file does not itself contain the strings it bans.
const j = (...parts) => new RegExp(parts.join(''));
const ANY = 'an' + 'y';
const TS = '@ts-';
const DEVNULL = '2>' + '/dev/null';

export const BANNED = [
  { id: 'any-annotation', re: j(':\\s*', ANY, '\\b'), why: 'type annotation with the forbidden top type' },
  { id: 'as-any', re: j('\\bas ', ANY, '\\b'), why: 'cast to the forbidden top type' },
  { id: 'angle-any', re: j('<', ANY, '>'), why: 'generic argument of the forbidden top type' },
  { id: 'ts-ignore', re: j(TS, 'ignore'), why: 'suppressed type error' },
  { id: 'ts-expect-error', re: j(TS, 'expect-error'), why: 'suppressed type error' },
  { id: 'empty-catch', re: /catch\s*(\([^)]*\))?\s*\{\s*\}/, why: 'swallowed catch' },
  { id: 'silent-catch-value', re: /\.catch\(\s*\(\s*\w*\s*\)\s*=>\s*(undefined|null|\{\s*\}|\[\s*\])\s*\)/, why: 'silent fallback on rejection' },
  { id: 'stderr-discarded', re: j(DEVNULL), why: 'stderr discarded (lesson L-002)', allow: /^\s*until mkdir [^;]+ 2>\/dev\/null; do sleep \d+; done/ },
  { id: 'or-true', re: /\|\|\s*true\b/, why: 'failure turned into success' },
  { id: 'catch-typed-wide', re: j('catch\\s*\\(\\s*\\w+\\s*:\\s*', ANY, '\\s*\\)'), why: 'caught error typed with the forbidden top type' },
  { id: 'literal-credential', re: /\b(password|passwd|secret|api[_-]?key|token)\s*[:=]\s*['"][^'"\s]{8,}['"]/i, why: 'literal credential' },
  { id: 'placeholder', re: j('\\b(TO', 'DO|FIX', 'ME|TB', 'D)\\b'), why: 'placeholder marker in a work product' },
];

export function bannedHits(line) {
  return BANNED.filter((p) => p.re.test(line) && !(p.allow && p.allow.test(line)));
}
