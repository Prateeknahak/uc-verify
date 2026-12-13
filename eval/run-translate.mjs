#!/usr/bin/env node
/**
 * Note-translation test: sends eval/translate-cases.json to netlify/functions/translate.ts (the code the app
 * deploys, bundled with esbuild) in one request, checks each answer and writes eval/translate-results.md.
 *
 *   node eval/run-translate.mjs
 *
 * Key: GEMINI_API_KEY from the environment or the repo's .env (never printed). Behind an HTTPS proxy that
 * injects the key, run with NODE_USE_ENV_PROXY=1 (Node's fetch ignores HTTPS_PROXY otherwise).
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const EVAL_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(EVAL_DIR, '..');

const envFile = path.join(ROOT, '.env');
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
}
if (!process.env.GEMINI_API_KEY) console.warn('! GEMINI_API_KEY is not set: the function will fall back.');

const outdir = fs.mkdtempSync(path.join(os.tmpdir(), 'uc-translate-'));
await build({ entryPoints: [path.join(ROOT, 'netlify/functions/translate.ts')], bundle: true, platform: 'node', format: 'esm', outfile: path.join(outdir, 'f.mjs'), logLevel: 'error' });
const handler = (await import(pathToFileURL(path.join(outdir, 'f.mjs')).href)).default;

const { cases } = JSON.parse(fs.readFileSync(path.join(EVAL_DIR, 'translate-cases.json'), 'utf8'));
const notes = cases.map((c) => ({ id: c.id, text: c.text }));

const errors = [];
const origError = console.error;
console.error = (...a) => errors.push(a.join(' '));
const call = async () => (await handler(new Request('http://localhost/.netlify/functions/translate', { method: 'POST', body: JSON.stringify({ notes }) }))).json();
let res = await call();
if (res.source !== 'ai') {
  await new Promise((r) => setTimeout(r, 5000));
  res = await call();
}
console.error = origError;

const words = (t) => t.toLowerCase().match(/[a-z0-9]+/g) ?? [];
const digits = (t) => t.match(/\d+/g) ?? [];
const english = new Map((res.items ?? []).map((i) => [i.id, i.english]));

const rows = cases.map((c) => {
  const en = english.get(c.id) ?? '';
  const why = [];
  if (!en) why.push('no translation');
  else if (c.lang === 'english') {
    if (en.trim() !== c.text.trim()) why.push('English note was changed');
  } else {
    const w = words(en);
    for (const group of c.must_mention ?? []) {
      if (!group.some((g) => (g.includes(' ') ? en.toLowerCase().includes(g) : w.some((x) => x.startsWith(g.toLowerCase()))))) why.push(`missing: ${group[0]}`);
    }
    const extra = digits(en).filter((d) => !digits(c.text).includes(d));
    if (extra.length) why.push(`added numbers: ${extra.join(', ')}`);
    const lost = digits(c.text).filter((d) => !digits(en).includes(d));
    if (lost.length) why.push(`number not kept as written: ${lost.join(', ')}`);
    if (/[ऀ-ॿ]/.test(en)) why.push('still in Devanagari');
    if (en.trim().toLowerCase() === c.text.trim().toLowerCase()) why.push('not translated');
  }
  return { ...c, en, ok: why.length === 0, why };
});

const esc = (s) => String(s).replace(/\|/g, '\\|');
const passed = rows.filter((r) => r.ok).length;
const md = [
  '# Note translation test',
  '',
  `Run on ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC against \`netlify/functions/translate.ts\`. Source: **${res.source === 'ai' ? `Gemini (${res.model})` : 'fallback (no AI answer)'}**. All 8 notes in one request.`,
  '',
  `**Correct: ${passed}/${rows.length}**`,
  '',
  'Correct means: the meaning is kept (each key idea of the note appears), numbers stay exactly as written in digits, no facts are added, Devanagari is translated, and notes already in English come back unchanged.',
  '',
  '| # | Type | Original | English | Correct? |',
  '| --- | --- | --- | --- | --- |',
  ...rows.map((r) => `| ${r.id} | ${r.lang} | ${esc(r.text)} | ${esc(r.en || '(none)')} | ${r.ok ? 'Yes' : `No: ${esc(r.why.join('; '))}`} |`),
  '',
  ...(errors.length ? ['Function errors:', '', ...errors.map((e) => `- ${e}`), ''] : []),
].join('\n');
fs.writeFileSync(path.join(EVAL_DIR, 'translate-results.md'), md);
console.log(md);
