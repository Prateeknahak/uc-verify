import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Download, Loader2, PencilLine, ShieldCheck, Sparkles, Star } from 'lucide-react';
import { useBooking, useStore } from '../store/useStore';
import { buildReport, currentSummary, noteDisplay, notesToTranslate, reportEmailHtml, summaryTextFor, type Tone } from '../lib/report';
import { fetchSummary } from '../lib/summary';
import { fetchTranslations } from '../lib/translate';
import { formatMedium } from '../lib/dates';
import { Button, Card, DemoTag, Skeleton, StickyCTA, TopBar, cx } from '../components/ui';
import { EmailBox } from '../components/EmailBox';
import NotFound from '../components/NotFound';

const TONE_CLS: Record<Tone, string> = {
  good: 'text-[#15803D]',
  warn: 'text-[#A16207]',
  bad: 'text-[#B91C1C]',
  neutral: 'text-muted',
};

/**
 * S12. In "review" mode (right after generating) it asks whether to change anything before the email step;
 * in "final" mode it shows the email and PDF actions.
 */
export default function Report({ mode = 'final' }: { mode?: 'review' | 'final' }) {
  const review = mode === 'review';
  const { id } = useParams();
  const booking = useBooking(id);
  const navigate = useNavigate();
  const setSummary = useStore((s) => s.setSummary);
  const setNoteTranslations = useStore((s) => s.setNoteTranslations);
  const setEmailStatus = useStore((s) => s.setEmailStatus);
  const profileEmail = useStore((s) => s.profile.email);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [pdfError, setPdfError] = useState('');

  const report = useMemo(() => (booking ? buildReport(booking) : undefined), [booking]);
  // Only a summary written for the current answers is ever shown, emailed or put in the PDF.
  const summary = booking ? currentSummary(booking) : undefined;
  const verified = booking?.verification?.status === 'verified';
  const rev = booking?.verification?.rev ?? 0;

  useEffect(() => {
    if (!booking || !report || !verified || summary) return;
    let cancelled = false;
    fetchSummary(report, rev).then((s) => {
      if (!cancelled) setSummary(booking.id, s);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [booking?.id, verified, rev, !!summary]);

  // Put the customer's notes into English once; only new or edited notes are sent. On failure the originals stay.
  const pending = booking && verified ? notesToTranslate(booking) : [];
  const pendingKey = pending.map((n) => `${n.id}\u0000${n.text}`).join('\u0001');
  useEffect(() => {
    if (!booking || !pending.length) return;
    let cancelled = false;
    fetchTranslations(pending).then((t) => {
      if (!cancelled && t) setNoteTranslations(booking.id, t);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [booking?.id, pendingKey]);

  if (!booking || !report) return <NotFound what="report" />;
  if (!verified) {
    return (
      <div>
        <TopBar title="Report" />
        <div className="px-6 py-16 text-center">
          <p className="text-[17px] font-semibold">No report for this service</p>
          <p className="mt-1 text-[14px] text-muted">
            {booking.verification?.status === 'skipped' ? 'The 2-minute check was skipped, so there is nothing to report.' : 'Finish the 2-minute check first.'}
          </p>
          {booking.verification?.status !== 'skipped' && (
            <Button className="mt-6" onClick={() => navigate(`/v/${booking.id}/intro`)}>
              Go to the check
            </Button>
          )}
        </div>
      </div>
    );
  }

  const summaryText = summary ? summaryTextFor(report, summary) : '';
  const downloadPdf = async () => {
    setPdfBusy(true);
    setPdfError('');
    try {
      const { downloadReportPdf } = await import('../lib/pdf');
      await downloadReportPdf(report, { text: summaryTextFor(report, summary), source: summary?.source ?? 'template' });
    } catch {
      setPdfError('Could not create the PDF. Please try again.');
    } finally {
      setPdfBusy(false);
    }
  };

  const closed = !!booking.closedAt;
  const next = () => {
    if (closed) navigate('/bookings');
    else if (booking.reminder) navigate(`/v/${booking.id}/close`);
    else navigate(`/v/${booking.id}/reminder`);
  };

  const meta: [string, string][] = [
    ['Customer', report.customerName],
    ['Booking ID', report.bookingLabel],
    ['Service', report.serviceName],
    ['Professional', report.proName],
    ['Date', formatMedium(report.serviceDate)],
    ...report.timeRows,
  ];

  let lastSection = '';
  const editHref = `/v/${booking.id}/edit?from=${review ? 'review' : 'report'}`;
  const emailStale = !!(booking.email && booking.verification?.editedAt && booking.email.at < booking.verification.editedAt);

  return (
    <div className="pb-28">
      <TopBar
        title={review ? 'Review your report' : 'Your service report'}
        fallback={review ? `/v/${booking.id}/rate` : '/bookings'}
        right={
          !review && (
            <Link to={editHref} className="tap inline-flex min-h-[44px] items-center gap-1 rounded-lg px-2 text-[14px] font-semibold text-brand hover:bg-brand-soft">
              <PencilLine size={16} /> Edit
            </Link>
          )
        }
      />
      <div className="space-y-4 px-4 pt-4">
        {booking.kind === 'demo' && <DemoTag />}

        {review && (
          <div className="rounded-card bg-brand-soft p-4">
            <p className="text-[17px] font-bold leading-snug">Want to change anything before we send it?</p>
            <p className="mt-1 text-[14px] text-[#4A4A4A]">Your report is ready. Check it below, then edit it or carry on to email it.</p>
          </div>
        )}

        {booking.verification?.editedAt && report.editedText && (
          <p className="inline-flex items-center gap-1.5 rounded-md bg-[#FEF6DC] px-2 py-1 text-[12px] font-semibold text-warn">
            <PencilLine size={12} /> Edited · {report.editedText}
          </p>
        )}

        {/* Booking block */}
        <Card className="overflow-hidden">
          <div className="bg-[#F8F6FE] px-4 py-3">
            <p className="text-[13px] font-medium text-brand">{report.categoryName}</p>
            <p className="text-[18px] font-bold leading-snug">{report.serviceName}</p>
          </div>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 px-4 py-4">
            {meta.map(([k, v]) => (
              <div key={k} className="min-w-0">
                <dt className="text-[12px] text-muted">{k}</dt>
                <dd className="break-words text-[14px] font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="flex items-center gap-2 border-t border-line px-4 py-3">
            <ShieldCheck size={20} className="text-[#15803D]" />
            <p className="text-[14px]">
              Warranty ends <strong>{report.warrantyEndText}</strong>
            </p>
          </div>
        </Card>

        {/* Counts */}
        <div className="grid grid-cols-3 gap-2 text-center">
          {[
            { n: report.counts.done, label: 'Done properly', cls: 'bg-[#ECF8F0] text-[#166534]' },
            { n: report.counts.fix, label: 'Needs a fix', cls: 'bg-[#FEF8E7] text-[#854D0E]' },
            { n: report.counts.notdone, label: 'Not done', cls: 'bg-[#FDEEEE] text-[#991B1B]' },
          ].map((c) => (
            <div key={c.label} className={cx('rounded-xl px-2 py-3', c.cls)}>
              <p className="text-[22px] font-bold leading-none">{c.n}</p>
              <p className="mt-1 text-[12px] font-medium">{c.label}</p>
            </div>
          ))}
        </div>

        {/* AI summary */}
        <Card className="p-4">
          <div className="flex items-center gap-2">
            <Sparkles size={18} className="text-brand" />
            <p className="text-[15px] font-bold">Summary</p>
            {summary && (
              <span className="ml-auto rounded-md bg-brand-soft px-2 py-0.5 text-[11px] font-medium text-brand">
                {summary.source === 'ai' ? 'Written by AI from your answers' : 'Generated from your answers'}
              </span>
            )}
          </div>
          {!summary ? (
            <div className="mt-3 space-y-2" aria-label="Loading summary">
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-[92%]" />
              <Skeleton className="h-3.5 w-[96%]" />
              <Skeleton className="h-3.5 w-[60%]" />
            </div>
          ) : (
            <p className="mt-2 animate-fadeIn text-[14px] leading-relaxed text-[#2B2B2B]">{summaryText}</p>
          )}
          {summary?.source === 'template' && <p className="mt-2 text-[11px] text-muted">AI summary unavailable right now, so this was built from a template.</p>}
        </Card>

        {/* Item table */}
        <Card>
          <div className="px-4 pt-4">
            <p className="text-[15px] font-bold">Checklist</p>
          </div>
          <table className="mt-1 w-full text-left">
            <thead className="sr-only">
              <tr>
                <th>Item</th>
                <th>Result</th>
              </tr>
            </thead>
            <tbody>
              {report.rows.map((row, i) => {
                const head = row.section !== lastSection;
                lastSection = row.section;
                return [
                  head && (
                    <tr key={`h-${i}`}>
                      <th colSpan={2} scope="colgroup" className="px-4 pb-1 pt-4 text-[12px] font-semibold uppercase tracking-wide text-muted">
                        {row.section}
                      </th>
                    </tr>
                  ),
                  <tr key={i} className="border-t border-line first:border-t-0">
                    <td className="py-3 pl-4 pr-2 align-top text-[14px]">
                      {row.label}
                      {row.comment && <Note original={row.comment} english={row.commentEnglish} />}
                    </td>
                    <td className={cx('py-3 pl-2 pr-4 text-right align-top text-[13px] font-semibold', TONE_CLS[row.tone])}>{row.result}</td>
                  </tr>,
                ];
              })}
            </tbody>
          </table>
        </Card>

        {report.ratings && (
          <Card className="p-4">
            <p className="text-[15px] font-bold">Your rating</p>
            <div className="mt-2 space-y-1.5 text-[14px]">
              {[
                ['Overall', report.ratings.overall],
                ['Work quality', report.ratings.quality],
                ['Professional', report.ratings.professional],
              ].map(([k, n]) => (
                <div key={k} className="flex items-center justify-between">
                  <span className="text-muted">{k}</span>
                  {Number(n) > 0 ? (
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <Star size={14} className="fill-[#F5B400] text-[#F5B400]" /> {n}/5
                    </span>
                  ) : (
                    <span className="text-muted">Not rated</span>
                  )}
                </div>
              ))}
            </div>
            {report.ratings.comment && (
              <div className="mt-3 rounded-xl bg-[#F8F8F8] p-3 text-[14px]">
                <Note original={report.ratings.comment} english={report.ratings.commentEnglish} quoted />
              </div>
            )}
          </Card>
        )}

        {/* Actions (after the review step) */}
        {!review && (
        <Card className="p-4">
          <p className="mb-3 text-[15px] font-bold">Keep a copy</p>
          {emailStale && (
            <p className="mb-3 rounded-xl bg-[#FEF6DC] px-3 py-2 text-[13px] text-warn">
              The last email was sent before your latest edit. Send it again to share the updated report.
            </p>
          )}
          <EmailBox
            idPrefix="report"
            initialEmail={booking.email?.to ?? profileEmail}
            status={booking.email}
            buttonLabel="Email me this report"
            note="Sent only to you. We never message Urban Company or the professional."
            build={() => ({
              subject: `Your ${report.serviceName} report · ${report.serviceDateText}`,
              html: reportEmailHtml(report, summaryTextFor(report, summary)),
            })}
            onResult={(s) => setEmailStatus(booking.id, s)}
          />
          <Button block variant="outline" className="mt-3" onClick={downloadPdf} disabled={pdfBusy}>
            {pdfBusy ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />} Download PDF
          </Button>
          {pdfError && <p className="mt-2 text-[13px] text-[#B91C1C]">{pdfError}</p>}
        </Card>
        )}
      </div>

      <StickyCTA>
        {review ? (
          <>
            <Button variant="outline" className="flex-1 whitespace-nowrap !px-3" onClick={() => navigate(editHref)}>
              <PencilLine size={18} /> Edit report
            </Button>
            <Button className="flex-1 whitespace-nowrap !px-3" onClick={() => navigate(`/v/${booking.id}/report`)}>
              Looks good, skip
            </Button>
          </>
        ) : (
          <Button block onClick={next}>
            {closed ? 'Back to bookings' : booking.reminder ? 'Continue to close' : 'Next: set a reminder'}
          </Button>
        )}
      </StickyCTA>
    </div>
  );
}

/** A customer note: the English in normal text, then what they actually wrote (only when it differs). */
function Note({ original, english, quoted }: { original: string; english?: string; /** larger text, for the rating comment */ quoted?: boolean }) {
  const d = noteDisplay(original, english);
  return (
    <span className="mt-0.5 block">
      {/* The customer's own words are quoted; an English translation is not. */}
      <span className={cx('block break-words', quoted ? 'text-[14px] text-ink' : 'text-[13px] text-[#404040]')}>{d.original ? d.main : `“${d.main}”`}</span>
      {d.original && <span className="mt-0.5 block break-words text-[12px] text-muted">customer wrote: “{d.original}”</span>}
    </span>
  );
}
