import type { NoteTranslation } from '../store/types';

/**
 * Asks the Netlify Function to put the customer's notes into plain English.
 * Returns translations keyed by note id, or null on any failure (the app then keeps showing the originals).
 */
export async function fetchTranslations(notes: { id: string; text: string }[]): Promise<Record<string, NoteTranslation> | null> {
  if (!notes.length) return {};
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch('/.netlify/functions/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ notes }),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`status ${res.status}`);
    const data = (await res.json()) as { items?: { id?: string; english?: string }[]; source?: string };
    if (data.source !== 'ai' || !Array.isArray(data.items)) throw new Error('no ai translation');
    const byId = new Map(notes.map((n) => [n.id, n.text]));
    const out: Record<string, NoteTranslation> = {};
    for (const it of data.items) {
      const original = it.id ? byId.get(it.id) : undefined;
      const english = it.english?.trim();
      if (original && english) out[it.id!] = { original, english };
    }
    return out;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
