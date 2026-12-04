import type { SummaryResult } from '../store/types';
import { summaryPayload, templateSummary, type ReportData } from './report';

/** Asks the Netlify Function for an AI summary; falls back to the rule-based template on any failure. */
export async function fetchSummary(r: ReportData, rev = 0): Promise<SummaryResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch('/.netlify/functions/summary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(summaryPayload(r)),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`status ${res.status}`);
    const data = (await res.json()) as { summary?: string; source?: string };
    const text = data.summary?.trim();
    if (!text || data.source !== 'ai') throw new Error('no ai summary');
    return { text, source: 'ai', rev };
  } catch {
    return { text: templateSummary(r), source: 'template', rev };
  } finally {
    clearTimeout(timer);
  }
}
