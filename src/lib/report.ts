import { getCategory, getChecklist, getService, WARRANTY_DAYS } from '../data/catalog';
import { leaveQuestions } from '../data/checklists';
import type { Booking, ItemAnswer, LeaveValue, SummaryResult } from '../store/types';
import { addDays, formatDateTime, formatLong, formatTime } from './dates';

export type Tone = 'good' | 'warn' | 'bad' | 'neutral';

export interface ReportRow {
  section: string;
  label: string;
  result: string;
  tone: Tone;
  comment?: string;
  /** AI English version of `comment`, when translated. */
  commentEnglish?: string;
}

export interface ReportItem {
  label: string;
  answer: 'done' | 'fix' | 'notdone' | 'unanswered';
  fixedOnSpot: boolean;
  comment?: string;
  commentEnglish?: string;
}

export interface ReportData {
  bookingLabel: string;
  customerName: string;
  serviceName: string;
  categoryName: string;
  proName: string;
  serviceDate: string;
  serviceDateText: string;
  startText: string;
  finishText: string;
  /** Label/value pairs for the time lines: either Start + Finish, or one "Completed at" line when they're within 5 minutes. */
  timeRows: [string, string][];
  verifiedAtText?: string;
  /** "4 Dec 2026, 2:05 pm" when the customer edited the report after generating it. */
  editedText?: string;
  warrantyEnd: string;
  warrantyEndText: string;
  items: ReportItem[];
  rows: ReportRow[];
  leave: { label: string; answer: LeaveValue | 'unanswered' }[];
  ratings?: { overall: number; quality: number; professional: number; comment: string; commentEnglish?: string };
  counts: { done: number; fix: number; notdone: number; fixedOnSpot: number; total: number };
}

export function itemResult(a: ItemAnswer | undefined): { text: string; tone: Tone } {
  if (!a?.value) return { text: 'Not answered', tone: 'neutral' };
  if (a.value === 'done') return { text: 'Done properly', tone: 'good' };
  const base = a.value === 'fix' ? 'Needs a fix' : 'Not done';
  if (a.fixedOnSpot) return { text: `${base}, then fixed on the spot`, tone: 'warn' };
  return { text: base, tone: a.value === 'fix' ? 'warn' : 'bad' };
}

const LEAVE_TEXT: Record<LeaveValue, { text: string; tone: Tone }> = {
  yes: { text: 'Yes', tone: 'good' },
  partly: { text: 'Partly', tone: 'warn' },
  no: { text: 'No', tone: 'bad' },
};

const SHORT_SERVICE_MS = 5 * 60 * 1000;

/**
 * Time lines for the report. Only recorded times are shown: a self-reported ("Verify a service")
 * report has none, so it shows just the service date. If start and finish are within 5 minutes,
 * one "Completed at" line replaces both.
 */
function timeRows(startedAt?: number, finishedAt?: number): [string, string][] {
  if (startedAt && finishedAt && Math.abs(finishedAt - startedAt) <= SHORT_SERVICE_MS) {
    return [['Time', `Completed at ${formatTime(finishedAt)}`]];
  }
  const rows: [string, string][] = [];
  if (startedAt) rows.push(['Start', formatTime(startedAt)]);
  if (finishedAt) rows.push(['Finish', formatTime(finishedAt)]);
  return rows;
}

export const RATING_NOTE_ID = 'rating';

/** The customer's notes as shown on the report (id = checklist item id, or "rating"). These are what gets translated. */
export function reportNotes(b: Booking): { id: string; text: string }[] {
  const v = b.verification;
  if (!v) return [];
  const notes: { id: string; text: string }[] = [];
  for (const c of getChecklist(b.serviceId)) {
    const a = v.answers[c.id];
    const text = a?.value !== 'done' ? a?.comment?.trim() : '';
    if (text) notes.push({ id: c.id, text });
  }
  const rc = v.ratings?.comment?.trim();
  if (rc) notes.push({ id: RATING_NOTE_ID, text: rc });
  return notes;
}

/** Notes that have no translation yet, or were edited since they were translated. */
export function notesToTranslate(b: Booking): { id: string; text: string }[] {
  const done = b.verification?.notesEnglish ?? {};
  return reportNotes(b).filter((n) => done[n.id]?.original !== n.text);
}

const sameText = (a: string, b: string) => a.trim().replace(/\s+/g, ' ').toLowerCase() === b.trim().replace(/\s+/g, ' ').toLowerCase();

/**
 * How to show a note: the English, plus the customer's original underneath when it differs.
 * Without a translation (or when the note was already English) only the original is shown.
 */
export function noteDisplay(original: string, english?: string): { main: string; original?: string } {
  if (!english || sameText(english, original)) return { main: original };
  return { main: english, original };
}

/** The summary text to show: a template summary is rebuilt so it picks up English notes translated later. */
export function summaryTextFor(r: ReportData, summary?: SummaryResult): string {
  if (!summary || summary.source === 'template') return templateSummary(r);
  return summary.text;
}

/** The stored summary, but only if it was written for the current answers. */
export function currentSummary(b: Booking): SummaryResult | undefined {
  const v = b.verification;
  if (!v?.summary) return undefined;
  return (v.summary.rev ?? 0) === (v.rev ?? 0) ? v.summary : undefined;
}

export function buildReport(b: Booking): ReportData {
  const service = getService(b.serviceId);
  const category = getCategory(b.categoryId);
  const checklist = getChecklist(b.serviceId);
  const v = b.verification;
  const answers = v?.answers ?? {};
  const english = (id: string, text?: string) => {
    const t = v?.notesEnglish?.[id];
    return text && t && t.original === text ? t.english : undefined;
  };

  const items: ReportItem[] = checklist.map((c) => {
    const a = answers[c.id];
    // Comments belong to flagged items; a stale comment on an item now marked done is ignored.
    const comment = a?.value && a.value !== 'done' ? a.comment?.trim() || undefined : undefined;
    return {
      label: c.label,
      answer: a?.value ?? 'unanswered',
      fixedOnSpot: !!a?.fixedOnSpot && a?.value !== 'done',
      comment,
      commentEnglish: english(c.id, comment),
    };
  });

  const rows: ReportRow[] = checklist.map((c) => {
    const r = itemResult(answers[c.id]);
    const comment = answers[c.id]?.value !== 'done' ? answers[c.id]?.comment?.trim() || undefined : undefined;
    return {
      section: c.section === 'tasks' ? 'A. Tasks done' : 'B. Quality check',
      label: c.label,
      result: r.text,
      tone: r.tone,
      comment,
      commentEnglish: english(c.id, comment),
    };
  });

  const leave = leaveQuestions.map((q) => ({ label: q.label, answer: (v?.leave[q.id] ?? 'unanswered') as LeaveValue | 'unanswered' }));
  leave.forEach((l) => {
    const t = l.answer === 'unanswered' ? { text: 'Not answered', tone: 'neutral' as Tone } : LEAVE_TEXT[l.answer];
    rows.push({ section: 'C. Professional', label: l.label, result: t.text, tone: t.tone });
  });

  const warrantyEnd = addDays(b.serviceDate, WARRANTY_DAYS);
  const counts = {
    done: items.filter((i) => i.answer === 'done').length,
    fix: items.filter((i) => i.answer === 'fix').length,
    notdone: items.filter((i) => i.answer === 'notdone').length,
    fixedOnSpot: items.filter((i) => i.fixedOnSpot).length,
    total: items.length,
  };

  return {
    bookingLabel: b.kind === 'self' ? 'Self-reported' : b.id,
    customerName: b.customerName || 'Customer',
    serviceName: service?.name ?? 'Service',
    categoryName: category?.name ?? '',
    proName: b.proName?.trim() || 'Not given',
    serviceDate: b.serviceDate,
    serviceDateText: formatLong(b.serviceDate),
    startText: b.startedAt ? formatTime(b.startedAt) : 'Not recorded',
    finishText: b.finishedAt ? formatTime(b.finishedAt) : 'Not recorded',
    timeRows: timeRows(b.startedAt, b.finishedAt),
    verifiedAtText: v?.completedAt ? formatDateTime(v.completedAt) : undefined,
    editedText: v?.editedAt ? formatDateTime(v.editedAt) : undefined,
    warrantyEnd,
    warrantyEndText: formatLong(warrantyEnd),
    items,
    rows,
    leave,
    ratings: v?.ratings ? { ...v.ratings, commentEnglish: english(RATING_NOTE_ID, v.ratings.comment?.trim()) } : undefined,
    counts,
  };
}

const joinList = (xs: string[]) =>
  xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`;

/** The customer's own notes, shown after the status so they can't be read as the status itself. */
const notesAfter = (xs: ReportItem[]) => {
  const noted = xs.filter((i) => i.comment);
  if (!noted.length) return '';
  const note = (i: ReportItem) => i.commentEnglish || i.comment;
  if (xs.length === 1) return ` (your note: "${note(noted[0])}")`;
  return ` (your notes: ${noted.map((i) => `${i.label}: "${note(i)}"`).join('; ')})`;
};
const labels = (xs: ReportItem[]) => joinList(xs.map((i) => i.label));

/** Rule-based summary used when the AI function is unavailable. Only items marked "done" are called done. */
export function templateSummary(r: ReportData): string {
  const done = r.items.filter((i) => i.answer === 'done').map((i) => i.label);
  const fixedFix = r.items.filter((i) => i.answer === 'fix' && i.fixedOnSpot);
  const openFix = r.items.filter((i) => i.answer === 'fix' && !i.fixedOnSpot);
  const fixedNot = r.items.filter((i) => i.answer === 'notdone' && i.fixedOnSpot);
  const openNot = r.items.filter((i) => i.answer === 'notdone' && !i.fixedOnSpot);

  const parts: string[] = [];
  parts.push(`You checked ${r.counts.total} items for your ${r.serviceName} on ${r.serviceDateText}.`);
  if (done.length === r.counts.total) parts.push(`You marked all of them as done properly: ${joinList(done)}.`);
  else if (done.length) parts.push(`You marked ${done.length} as done properly: ${joinList(done)}.`);
  else parts.push('You did not mark any item as done properly.');

  const flagged: string[] = [];
  if (fixedFix.length) flagged.push(`${labels(fixedFix)} needed a fix and ${fixedFix.length > 1 ? 'were' : 'was'} fixed on the spot${notesAfter(fixedFix)}`);
  if (fixedNot.length) flagged.push(`${labels(fixedNot)} ${fixedNot.length > 1 ? 'were' : 'was'} not done at first but fixed on the spot${notesAfter(fixedNot)}`);
  if (openFix.length) flagged.push(`${labels(openFix)} still ${openFix.length > 1 ? 'need' : 'needs'} a fix${notesAfter(openFix)}`);
  if (openNot.length) flagged.push(`${labels(openNot)} ${openNot.length > 1 ? 'were' : 'was'} not done${notesAfter(openNot)}`);
  if (flagged.length) parts.push(`${flagged.join('; ').replace(/^./, (c) => c.toUpperCase())}.`);

  parts.push(`Your ${WARRANTY_DAYS}-day warranty runs until ${r.warrantyEndText}, so raise anything still open before then.`);
  return parts.join(' ');
}

/** Payload for the Netlify AI function. Only facts the customer entered. */
export function summaryPayload(r: ReportData) {
  return {
    serviceName: r.serviceName,
    categoryName: r.categoryName,
    customerName: r.customerName,
    proName: r.proName,
    serviceDate: r.serviceDateText,
    warrantyEnd: r.warrantyEndText,
    items: r.items.map((i) => ({ label: i.label, answer: i.answer, fixedOnSpot: i.fixedOnSpot, comment: i.comment ?? '' })),
    beforeTheyLeave: r.leave,
    ratings: r.ratings ? { overall: r.ratings.overall, quality: r.ratings.quality, professional: r.ratings.professional, comment: r.ratings.comment } : null,
  };
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const TONE_COLOR: Record<Tone, string> = { good: '#15803D', warn: '#A16207', bad: '#B91C1C', neutral: '#757575' };

const EMAIL_FOOTER =
  '<p style="margin:24px 0 0;font-size:12px;color:#757575;">Concept prototype · Not affiliated with Urban Company. This email was sent to the address you entered in the prototype.</p>';

function emailNote(original: string, english?: string): string {
  const d = noteDisplay(original, english);
  return `<br><span style="color:#404040;font-size:13px;">${esc(d.main)}</span>${
    d.original ? `<br><span style="color:#757575;font-size:12px;">customer wrote: “${esc(d.original)}”</span>` : ''
  }`;
}

export function reportEmailHtml(r: ReportData, summary: string): string {
  const meta: [string, string][] = [
    ['Customer', r.customerName],
    ['Booking', r.bookingLabel],
    ['Service', r.serviceName],
    ['Professional', r.proName],
    ['Date', r.serviceDateText],
    ...r.timeRows,
    ...(r.editedText ? ([['Edited', r.editedText]] as [string, string][]) : []),
    ['Warranty ends', r.warrantyEndText],
  ];
  if (r.ratings) meta.push(['Your rating', `${r.ratings.overall}/5 overall · Work ${r.ratings.quality}/5 · Professional ${r.ratings.professional}/5`]);

  let lastSection = '';
  const rows = r.rows
    .map((row) => {
      const head =
        row.section !== lastSection
          ? `<tr><td colspan="2" style="padding:14px 0 6px;font-weight:700;font-size:13px;color:#0F0F0F;">${esc(row.section)}</td></tr>`
          : '';
      lastSection = row.section;
      return `${head}<tr><td style="padding:8px 8px 8px 0;border-top:1px solid #E8E8E8;font-size:14px;color:#0F0F0F;">${esc(row.label)}${
        row.comment ? emailNote(row.comment, row.commentEnglish) : ''
      }</td><td style="padding:8px 0;border-top:1px solid #E8E8E8;font-size:13px;font-weight:600;color:${TONE_COLOR[row.tone]};text-align:right;white-space:nowrap;">${esc(row.result)}</td></tr>`;
    })
    .join('');

  return `<div style="font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;max-width:560px;margin:0 auto;color:#0F0F0F;">
<h1 style="font-size:22px;margin:0 0 4px;">Your service report</h1>
<p style="margin:0 0 16px;color:#757575;font-size:14px;">${esc(r.serviceName)} · ${esc(r.serviceDateText)}</p>
<div style="background:#F1ECFD;border-radius:12px;padding:14px 16px;margin-bottom:16px;font-size:14px;line-height:1.5;">${esc(summary)}</div>
<table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:8px;">${meta
    .map(([k, val]) => `<tr><td style="padding:4px 0;color:#757575;width:130px;">${esc(k)}</td><td style="padding:4px 0;font-weight:600;">${esc(val)}</td></tr>`)
    .join('')}</table>
<table style="width:100%;border-collapse:collapse;">${rows}</table>
${r.ratings?.comment ? `<p style="font-size:14px;margin:16px 0 0;"><strong>Your comment:</strong> ${esc(noteDisplay(r.ratings.comment, r.ratings.commentEnglish).main)}${
    noteDisplay(r.ratings.comment, r.ratings.commentEnglish).original ? `<br><span style="color:#757575;font-size:12px;">customer wrote: “${esc(r.ratings.comment)}”</span>` : ''
  }</p>` : ''}
${EMAIL_FOOTER}
</div>`;
}

export function reminderEmailHtml(opts: { serviceName: string; dateText: string; reason: string; calendarUrl: string }): string {
  return `<div style="font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;max-width:560px;margin:0 auto;color:#0F0F0F;">
<h1 style="font-size:22px;margin:0 0 8px;">Reminder saved</h1>
<p style="font-size:15px;line-height:1.5;margin:0 0 12px;">We'll remind you about your next <strong>${esc(opts.serviceName)}</strong> on <strong>${esc(opts.dateText)}</strong>.</p>
<p style="font-size:14px;color:#757575;margin:0 0 16px;">Why then: ${esc(opts.reason)}.</p>
<p style="margin:0 0 8px;"><a href="${esc(opts.calendarUrl)}" style="display:inline-block;background:#6E42E5;color:#fff;text-decoration:none;padding:12px 18px;border-radius:10px;font-weight:600;font-size:14px;">Add to Google Calendar</a></p>
${EMAIL_FOOTER}
</div>`;
}
