import { noteDisplay, type ReportData, type Tone } from './report';

const TONE_RGB: Record<Tone, [number, number, number]> = {
  good: [21, 128, 61],
  warn: [161, 98, 7],
  bad: [185, 28, 28],
  neutral: [117, 117, 117],
};

/** Strip characters the built-in PDF fonts can't draw (emoji, non-Latin scripts). */
const safe = (s: string) => s.replace(/[^\x20-\x7E -ÿ–—‘’“”•]/g, '');

/** The English note, then what the customer wrote. Devanagari can't be drawn by the built-in fonts, so it's pointed to instead. */
function pdfNote(original: string, english?: string): string {
  const d = noteDisplay(original, english);
  if (!d.original) return safe(d.main) || (/[\u0900-\u097F]/.test(d.main) ? '(note in Hindi; shown in the app)' : '');
  const orig = /[\u0900-\u097F]/.test(d.original) ? '(customer wrote in Hindi; original shown in the app)' : `(customer wrote: "${safe(d.original)}")`;
  return `${safe(d.main)}\n${orig}`;
}

export async function downloadReportPdf(r: ReportData, summary: { text: string; source: 'ai' | 'template' } | undefined) {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')]);
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const W = doc.internal.pageSize.getWidth();
  const M = 40;
  let y = 48;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(15, 15, 15);
  doc.text('Service report', M, y);
  y += 18;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(117, 117, 117);
  doc.text(safe(`${r.serviceName} · ${r.serviceDateText}`), M, y);
  y += 20;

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
  if (r.ratings) {
    meta.push(['Overall rating', `${r.ratings.overall} / 5`]);
    meta.push(['Work quality', `${r.ratings.quality} / 5`]);
    meta.push(['Professional', `${r.ratings.professional} / 5`]);
  }

  autoTable(doc, {
    startY: y,
    body: meta.map(([k, v]) => [k, safe(v)]),
    theme: 'plain',
    styles: { fontSize: 10, cellPadding: 3, textColor: [15, 15, 15] },
    columnStyles: { 0: { textColor: [117, 117, 117], cellWidth: 110 }, 1: { fontStyle: 'bold' } },
    margin: { left: M, right: M },
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  y = (doc as any).lastAutoTable.finalY + 16;

  if (summary) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 15, 15);
    doc.text(summary.source === 'ai' ? 'Summary (written by AI from your answers)' : 'Summary (generated from your answers)', M, y);
    y += 14;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    const lines = doc.splitTextToSize(safe(summary.text), W - M * 2);
    doc.text(lines, M, y);
    y += lines.length * 13 + 12;
  }

  autoTable(doc, {
    startY: y,
    head: [['Section', 'Item', 'Result', 'Notes']],
    body: r.rows.map((row) => [row.section, safe(row.label), row.result, row.comment ? pdfNote(row.comment, row.commentEnglish) : '']),
    theme: 'grid',
    headStyles: { fillColor: [110, 66, 229], textColor: 255, fontStyle: 'bold' },
    styles: { fontSize: 9, cellPadding: 5, lineColor: [232, 232, 232], textColor: [15, 15, 15] },
    columnStyles: { 0: { cellWidth: 90 }, 2: { cellWidth: 120, fontStyle: 'bold' } },
    margin: { left: M, right: M },
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 2) {
        const tone = r.rows[data.row.index]?.tone ?? 'neutral';
        data.cell.styles.textColor = TONE_RGB[tone];
      }
    },
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  y = (doc as any).lastAutoTable.finalY + 16;

  if (r.ratings?.comment) {
    doc.setFontSize(10);
    doc.setTextColor(15, 15, 15);
    const lines = doc.splitTextToSize(`Your comment: ${pdfNote(r.ratings.comment, r.ratings.commentEnglish)}`, W - M * 2);
    doc.text(lines, M, y);
    y += lines.length * 13 + 8;
  }

  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(117, 117, 117);
    doc.text('Concept prototype · Not affiliated with Urban Company', M, doc.internal.pageSize.getHeight() - 20);
    doc.text(`Page ${i} of ${pages}`, W - M, doc.internal.pageSize.getHeight() - 20, { align: 'right' });
  }

  const name = `service-report-${r.serviceName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${r.serviceDate}.pdf`;
  doc.save(name);
}
