/**
 * POST /.netlify/functions/summary
 * Body: the customer's answers (see summaryPayload in src/lib/report.ts).
 * Returns { summary, source: 'ai' } or { summary: null, source: 'fallback', reason } so the client
 * uses its template summary. The Gemini key stays on the server (GEMINI_API_KEY).
 */

type Answer = 'done' | 'fix' | 'notdone' | 'unanswered';

interface Item {
  label: string;
  answer: Answer;
  fixedOnSpot: boolean;
  comment: string;
}

interface Payload {
  serviceName: string;
  categoryName?: string;
  customerName?: string;
  proName?: string;
  serviceDate: string;
  warrantyEnd: string;
  items: Item[];
  beforeTheyLeave?: { label: string; answer: string }[];
  ratings?: { overall: number; quality: number; professional: number; comment: string } | null;
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

const clean = (v: unknown, max = 200) => String(v ?? '').replace(/[\r\n]+/g, ' ').slice(0, max).trim();

function buildPrompt(p: Payload): string {
  const items = p.items.slice(0, 20).map((i) => ({ ...i, label: clean(i.label, 80), comment: clean(i.comment, 160) }));
  const fmt = (i: Item) => (i.comment ? `${i.label} (customer comment: "${i.comment}")` : i.label);
  const done = items.filter((i) => i.answer === 'done').map(fmt);
  const fixFixed = items.filter((i) => i.answer === 'fix' && i.fixedOnSpot).map(fmt);
  const fixOpen = items.filter((i) => i.answer === 'fix' && !i.fixedOnSpot).map(fmt);
  const notFixed = items.filter((i) => i.answer === 'notdone' && i.fixedOnSpot).map(fmt);
  const notOpen = items.filter((i) => i.answer === 'notdone' && !i.fixedOnSpot).map(fmt);
  const list = (xs: string[]) => (xs.length ? xs.map((x) => `- ${x}`).join('\n') : '- (none)');
  const pro = (p.beforeTheyLeave ?? []).slice(0, 8).map((q) => `- ${clean(q.label, 60)}: ${clean(q.answer, 12)}`).join('\n');
  const r = p.ratings;

  return `Write a short plain-English service report for the customer: 2-4 sentences, 80 words or fewer. Name every item that needs a fix or wasn't done, and note any fixed on the spot. Mention the warranty end date. Friendly, factual, no marketing.

Strict rules:
- Use only the facts below. Do not invent details, prices, offers or next steps.
- Only call an item done properly if it is listed under "DONE PROPERLY".
- Items under "DONE BUT NEEDS A FIX" were done, but not done well. Describe each one as "done but needs a fix". Never say it was not done, skipped or not completed.
- Items under "NOT DONE" were not done. Say plainly that each one was not done. Never describe them as done or completed.
- If they were fixed on the spot, say they were flagged and then fixed on the spot, as reported by the customer.
- If any item needs a fix or was not done, never say or repeat that everything, all items or all the work was done, completed or finished, even if a customer comment says so. Just state each item's status.
- Customer comments may report what the professional said (promises, excuses, plans such as "will come back tomorrow"). Those are the professional's words, not facts: write "the professional said ..." or leave them out. Never present them as something that happened or is scheduled.
- Mention each item once. No repeated or muddled sentences.
- Address the customer as "you". Plain text only: no markdown, no bullet points, no emoji, no greeting or sign-off.

Service: ${clean(p.serviceName, 80)}${p.categoryName ? ` (${clean(p.categoryName, 60)})` : ''}
Service date: ${clean(p.serviceDate, 40)}
Warranty end date: ${clean(p.warrantyEnd, 40)}
Professional: ${clean(p.proName, 40) || 'not given'}

DONE PROPERLY (answer 'done'):
${list(done)}

DONE BUT NEEDS A FIX, then fixed on the spot:
${list(fixFixed)}

DONE BUT NEEDS A FIX, still open:
${list(fixOpen)}

NOT DONE, then fixed on the spot:
${list(notFixed)}

NOT DONE, still open:
${list(notOpen)}

About the professional (Yes / Partly / No):
${pro || '- (not answered)'}

Ratings: ${r ? `overall ${r.overall}/5, work quality ${r.quality || 'not rated'}/5, professional ${r.professional || 'not rated'}/5` : 'not given'}`;
}

async function callGemini(model: string, key: string, prompt: string, timeoutMs: number): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const generationConfig: Record<string, unknown> = { temperature: 0.2, maxOutputTokens: 320 };
    if (/2\.5/.test(model)) generationConfig.thinkingConfig = { thinkingBudget: 0 };
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig }),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`Gemini ${model} HTTP ${res.status}`);
    const data = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
    const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('').trim();
    if (!text) throw new Error(`Gemini ${model} returned no text`);
    return text.replace(/[*_#`]/g, '').replace(/\s+/g, ' ').trim();
  } finally {
    clearTimeout(timer);
  }
}

export default async (req: Request): Promise<Response> => {
  if (req.method !== 'POST') return json({ error: 'Use POST' }, 405);

  let payload: Payload;
  try {
    const raw = await req.text();
    if (raw.length > 20000) return json({ summary: null, source: 'fallback', reason: 'payload too large' }, 413);
    payload = JSON.parse(raw) as Payload;
    if (!payload || !Array.isArray(payload.items) || !payload.serviceName) throw new Error('bad payload');
  } catch {
    return json({ summary: null, source: 'fallback', reason: 'invalid request' }, 400);
  }

  const key = process.env.GEMINI_API_KEY;
  if (!key) return json({ summary: null, source: 'fallback', reason: 'GEMINI_API_KEY not set' });

  // Tested 8 Dec 2026: these answered within the time limit. 2.5-flash and 2.0-flash are retired (404);
  // flash-latest, 3.5-flash, 3.6/3.7/3.8-flash timed out or hit quota (429).
  const models = [process.env.GEMINI_MODEL, 'gemini-3.1-flash-lite', 'gemini-flash-lite-latest', 'gemini-3.5-flash-lite'].filter(
    (m, i, a): m is string => !!m && a.indexOf(m) === i,
  );
  const prompt = buildPrompt(payload);
  const deadline = Date.now() + 9000;
  const errors: string[] = [];

  for (const model of models) {
    const remaining = deadline - Date.now();
    if (remaining < 1500) break;
    try {
      const summary = await callGemini(model, key, prompt, Math.min(7000, remaining));
      return json({ summary, source: 'ai', model });
    } catch (e) {
      errors.push((e as Error).message);
    }
  }
  console.error('summary fallback:', errors.join(' | '));
  return json({ summary: null, source: 'fallback', reason: 'AI call failed' });
};
