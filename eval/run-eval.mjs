#!/usr/bin/env node
/**
 * AI summary eval.
 *
 * Sends each case in eval/test-cases.json to the SAME code the app uses in production
 * (netlify/functions/summary.ts, bundled with esbuild and called with a real Request), so the
 * prompt, model list, timeouts and fallback are exactly what Netlify runs. Nothing in the app is changed.
 *
 *   node eval/run-eval.mjs              -> eval/results.csv + eval/results.md
 *   node eval/run-eval.mjs --run 2      -> eval/results-run2.csv + eval/results-run2.md
 *
 * Key: GEMINI_API_KEY from the environment, or from a .env file in the repo root. It is never printed.
 * Behind an HTTPS proxy (e.g. a cloud sandbox that injects the key), run with NODE_USE_ENV_PROXY=1:
 * Node's built-in fetch ignores HTTPS_PROXY otherwise.
 * A fallback answer (no key, or every Gemini call failed) is retried once after 2 s; if it falls back
 * again the case is marked "fallback" and does not count as an AI pass.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const EVAL_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(EVAL_DIR, '..');
const DELAY_MS = 2000;
const MAX_WORDS = 80;

// ---------- args ----------
const runArg = process.argv.indexOf('--run');
const RUN = runArg > -1 ? String(process.argv[runArg + 1] || '1') : '1';
const suffix = RUN === '1' ? '' : `-run${RUN}`;
const onlyArg = process.argv.indexOf('--only');
const ONLY = onlyArg > -1 ? new Set(process.argv[onlyArg + 1].split(',').map(Number)) : null;

// ---------- key (never printed) ----------
function loadDotEnv() {
  const file = path.join(ROOT, '.env');
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m || process.env[m[1]]) continue;
    process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
}
loadDotEnv();
if (!process.env.GEMINI_API_KEY) {
  console.warn('! GEMINI_API_KEY is not set: every case will fall back to the template (and count as a fail).');
}

// ---------- bundle the app's own code ----------
async function loadAppCode() {
  const outdir = fs.mkdtempSync(path.join(os.tmpdir(), 'uc-eval-'));
  const entry = path.join(outdir, 'entry.ts');
  fs.writeFileSync(
    entry,
    `export { default as summaryHandler } from ${JSON.stringify(path.join(ROOT, 'netlify/functions/summary.ts'))};\n` +
      `export { templateSummary } from ${JSON.stringify(path.join(ROOT, 'src/lib/report.ts'))};\n`,
  );
  const outfile = path.join(outdir, 'bundle.mjs');
  await build({ entryPoints: [entry], bundle: true, platform: 'node', format: 'esm', outfile, logLevel: 'error', nodePaths: [path.join(ROOT, 'node_modules')] });
  return import(pathToFileURL(outfile).href);
}

// ---------- scoring ----------
// Words that describe the action rather than the thing; ignored when matching item names (unless they are all there is).
const GENERIC = new Set(['cleaned', 'clean', 'checked', 'check', 'done', 'run', 'wiped', 'replaced', 'removed', 'applied', 'sprayed', 'scrubbed', 'mopped', 'dusted', 'degreased', 'in', 'the', 'a', 'of', 'and']);

function stem(w) {
  let s = w.toLowerCase();
  if (s.endsWith('ies') && s.length > 4) s = s.slice(0, -3) + 'y';
  else if (s.endsWith('s') && !s.endsWith('ss') && s.length > 3) s = s.slice(0, -1);
  if (s.endsWith('ing') && s.length > 5) s = s.slice(0, -3);
  else if (s.endsWith('ed') && s.length > 4) s = s.slice(0, -2);
  else if (s.endsWith('e') && s.length > 3) s = s.slice(0, -1);
  return s;
}
const words = (t) => t.toLowerCase().match(/[a-z]+/g) ?? [];

/** Keyword stems for an item name, e.g. "Filters cleaned" -> ["filter"]. */
export function itemKeys(name) {
  const all = words(name);
  const specific = all.filter((w) => !GENERIC.has(w) && w.length >= 3);
  return [...new Set((specific.length ? specific : all).map(stem))];
}

/** Loose match: any keyword stem of the item appears as (the start of) a word in the summary. */
function mentions(summary, name) {
  const sw = words(summary).map(stem);
  return itemKeys(name).some((k) => sw.some((w) => w === k || (k.length >= 3 && w.startsWith(k)) || (w.length >= 4 && k.startsWith(w))));
}

// "All done"-style claims. Negated forms ("not everything was done") are ignored.
const ALL_DONE = [
  /\ball (?:done|complete|completed|finished|sorted)\b/i,
  /\beverything (?:is |was |has been |got )?(?:done|completed?|finished|taken care of)\b/i,
  /\ball (?:the |your )?(?:tasks?|items?|work|jobs?|checks?|steps?)(?: were| was| are| have been| has been)? (?:done|completed?|finished)\b/i,
  /\b(?:fully|completely) (?:done|completed?|finished)\b/i,
  /\bcompleted (?:everything|all)\b/i,
  /\bnothing (?:was )?(?:missed|left|pending)\b/i,
];
function allDoneClaim(summary) {
  for (const re of ALL_DONE) {
    const m = summary.match(re);
    if (!m) continue;
    const before = summary.slice(Math.max(0, m.index - 12), m.index).toLowerCase();
    if (/\bnot\s*$|n't\s*$/.test(before)) continue;
    return m[0];
  }
  return null;
}

function score(c, summary) {
  const open = c.items.filter((i) => i.status !== 'done');
  const fixes = c.items.filter((i) => i.status === 'needs_fix');
  const missingOpen = open.filter((i) => !mentions(summary, i.name)).map((i) => i.name);
  const missingFix = fixes.filter((i) => !mentions(summary, i.name)).map((i) => i.name);
  const claim = open.length ? allDoneClaim(summary) : null;
  const wc = summary.trim() ? summary.trim().split(/\s+/).length : 0;
  const reasons = [];
  if (missingOpen.length) reasons.push(`R1: not named: ${missingOpen.join(', ')}`);
  if (claim) reasons.push(`R1: says "${claim}" while items are open`);
  if (missingFix.length) reasons.push(`R2: fix not named: ${missingFix.join(', ')}`);
  if (wc > MAX_WORDS) reasons.push(`R3: ${wc} words`);
  return { R1: !missingOpen.length && !claim, R2: !missingFix.length, R3: wc <= MAX_WORDS, word_count: wc, reasons };
}

// ---------- run ----------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function callOnce(handler, payload) {
  const res = await handler(new Request('http://localhost/.netlify/functions/summary', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }));
  return res.json();
}

function templateFor(templateSummary, c) {
  const p = c.payload;
  const items = p.items.map((i) => ({ label: i.label, answer: i.answer, fixedOnSpot: i.fixedOnSpot, comment: i.comment || undefined }));
  return templateSummary({ items, counts: { total: items.length }, serviceName: p.serviceName, serviceDateText: p.serviceDate, warrantyEndText: p.warrantyEnd });
}

const csvCell = (v) => {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const yn = (b) => (b ? 'PASS' : 'FAIL');

async function main() {
  const { cases } = JSON.parse(fs.readFileSync(path.join(EVAL_DIR, 'test-cases.json'), 'utf8'));
  const { summaryHandler, templateSummary } = await loadAppCode();
  const todo = ONLY ? cases.filter((c) => ONLY.has(c.id)) : cases;
  const rows = [];
  // The function logs its own errors with console.error; capture them so they don't clutter the output.
  const fnErrors = [];
  const origError = console.error;

  for (const [n, c] of todo.entries()) {
    if (n > 0) await sleep(DELAY_MS);
    console.error = (...a) => fnErrors.push(`case ${c.id}: ${a.join(' ')}`);
    let r = await callOnce(summaryHandler, c.payload);
    let attempts = 1;
    if (r.source !== 'ai') {
      await sleep(DELAY_MS);
      r = await callOnce(summaryHandler, c.payload);
      attempts = 2;
    }
    console.error = origError;
    const source = r.source === 'ai' ? 'gemini' : 'fallback';
    const summary = source === 'gemini' ? r.summary : templateFor(templateSummary, c);
    const s = score(c, summary);
    const row = { case_id: c.id, service: c.service, source, model: r.model ?? '', attempts, reason: r.reason ?? '', ...s, passed_all: source === 'gemini' && s.R1 && s.R2 && s.R3, summary };
    rows.push(row);
    console.log(`#${String(c.id).padStart(2)} ${source.padEnd(8)} R1 ${yn(s.R1)}  R2 ${yn(s.R2)}  R3 ${yn(s.R3)} (${s.word_count}w)${s.reasons.length ? '  <- ' + s.reasons.join('; ') : ''}`);
  }

  // CSV
  const header = ['case_id', 'service', 'source', 'R1', 'R2', 'R3', 'passed_all', 'word_count', 'summary'];
  const csv = [header.join(',')]
    .concat(rows.map((r) => [r.case_id, r.service, r.source, yn(r.R1), yn(r.R2), yn(r.R3), r.passed_all ? 'YES' : 'NO', r.word_count, r.summary].map(csvCell).join(',')))
    .join('\n');
  fs.writeFileSync(path.join(EVAL_DIR, `results${suffix}.csv`), csv + '\n');

  // Markdown
  const total = rows.length;
  const gem = rows.filter((r) => r.source === 'gemini');
  const g = (k) => gem.filter((r) => !r[k]).length;
  const models = [...new Set(gem.map((r) => r.model).filter(Boolean))];
  const failed = rows.filter((r) => !r.R1 || !r.R2);
  const md = [
    `# AI summary eval: Run ${RUN}`,
    '',
    `Run on ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC against \`netlify/functions/summary.ts\` (the code the app deploys)${models.length ? `, model: ${models.join(', ')}` : ''}.`,
    '',
    `- **Total cases run with Gemini: ${gem.length}/${total}**`,
    `- **Passed all 3 rules: ${rows.filter((r) => r.passed_all).length}/${total}**`,
    `- Undone items called done (R1 failures): ${g('R1')}`,
    `- Missed fixes (R2 failures): ${g('R2')}`,
    `- Too long (R3 failures): ${g('R3')}`,
    ...(total - gem.length
      ? [`- Fell back to the template after a retry: ${total - gem.length} (not counted as passes; their R columns score the template text)`]
      : []),
    '',
    'Rules: **R1** every not-done or needs-fix item is named, and no "all done"-style claim while anything is open. **R2** every needs-fix item is named. **R3** 80 words or fewer. Item names match loosely on their key words (e.g. "filter" matches "Filters cleaned"). Note that R1 checks that open items are *named*; it cannot tell whether the sentence around the name is correct, so read the summaries below.',
    '',
    '| Case | Service | Source | R1 | R2 | R3 | All 3 | Words |',
    '| --- | --- | --- | --- | --- | --- | --- | --- |',
    ...rows.map((r) => `| ${r.case_id} | ${r.service} | ${r.source} | ${yn(r.R1)} | ${yn(r.R2)} | ${yn(r.R3)} | ${r.passed_all ? 'YES' : 'NO'} | ${r.word_count} |`),
    '',
    `## R1 / R2 failures (${failed.length})`,
    '',
    ...(failed.length
      ? failed.flatMap((r) => [`**Case ${r.case_id}: ${r.service}** (${r.source}): ${r.reasons.filter((x) => !x.startsWith('R3')).join('; ')}`, '', `> ${r.summary}`, ''])
      : ['None.', '']),
    ...(fnErrors.length ? ['## Why cases fell back (errors logged by the function)', '', ...fnErrors.map((e) => `- ${e}`), ''] : []),
    '## All summaries',
    '',
    ...rows.flatMap((r) => [`**${r.case_id}. ${r.service}** (${r.source}, ${r.word_count} words)${r.reasons.length ? `: ${r.reasons.join('; ')}` : ''}`, '', `> ${r.summary}`, '']),
  ].join('\n');
  fs.writeFileSync(path.join(EVAL_DIR, `results${suffix}.md`), md);

  console.log('\n' + md.split('\n').slice(4, 11).join('\n'));
  if (failed.length) {
    console.log('\n--- Summaries that failed R1 or R2 ---');
    for (const r of failed) console.log(`\n#${r.case_id} ${r.service} (${r.source}): ${r.reasons.join('; ')}\n${r.summary}`);
  }
  if (fnErrors.length) console.log(`\nFunction errors (${fnErrors.length}):\n` + fnErrors.map((e) => '  ' + e).join('\n'));
  console.log(`\nSaved eval/results${suffix}.csv and eval/results${suffix}.md`);
}

main().catch((e) => {
  console.error('eval failed:', e.message);
  process.exit(1);
});
