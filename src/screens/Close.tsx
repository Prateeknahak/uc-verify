import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, Download, FileText, House, Loader2 } from 'lucide-react';
import { useBooking, useStore } from '../store/useStore';
import { formatLong } from '../lib/dates';
import { buildReport, currentSummary, summaryTextFor } from '../lib/report';
import type { Booking, Reminder } from '../store/types';
import { BackButton, Button, Card, StickyCTA, TopBar, cx } from '../components/ui';
import { ServiceHeader } from '../components/ServiceHeader';
import NotFound from '../components/NotFound';

function statusLines(b: Booking, reminder?: Reminder) {
  const v = b.verification?.status;
  const verification = v === 'verified' ? { text: 'Verified', tone: 'good' } : v === 'skipped' ? { text: 'Skipped', tone: 'muted' } : { text: 'Not finished', tone: 'warn' };
  const email =
    v !== 'verified'
      ? { text: 'No report', tone: 'muted' }
      : !b.email
        ? { text: 'Not emailed', tone: 'muted' }
        : b.email.kind === 'sent'
          ? { text: `Sent to ${b.email.to}`, tone: 'good' }
          : b.email.kind === 'demo'
            ? { text: 'Demo mode: email not actually sent', tone: 'muted' }
            : { text: 'Email failed', tone: 'warn' };
  const rem =
    b.reminder?.status === 'set' && reminder
      ? { text: `Set for ${formatLong(reminder.date)}`, tone: 'good' }
      : b.reminder?.status === 'declined'
        ? { text: 'No reminder', tone: 'muted' }
        : { text: 'Not set', tone: 'muted' };
  return { verification, email, rem };
}

const toneCls = (t: string) => (t === 'good' ? 'text-[#15803D]' : t === 'warn' ? 'text-[#A16207]' : 'text-muted');

/** S14 */
export default function Close() {
  const { id } = useParams();
  const booking = useBooking(id);
  const navigate = useNavigate();
  const reminders = useStore((s) => s.reminders);
  const updateBooking = useStore((s) => s.updateBooking);

  if (!booking) return <NotFound what="booking" />;
  const reminder = booking.reminder?.status === 'set' ? reminders[booking.reminder.reminderId] : undefined;
  const s = statusLines(booking, reminder);

  const close = () => {
    updateBooking(booking.id, { closedAt: Date.now(), status: 'completed' });
    navigate(`/v/${booking.id}/done`, { replace: true });
  };

  const rows: [string, { text: string; tone: string }][] = [
    ['Booking ID', { text: booking.kind === 'self' ? 'Self-reported' : booking.id, tone: 'ink' }],
    ['Verification', s.verification],
    ['Report email', s.email],
    ['Reminder', s.rem],
  ];

  return (
    <div className="pb-28">
      <TopBar title="Close service" fallback={`/v/${booking.id}/reminder`} />
      <div className="space-y-4 px-4 pt-4">
        <ServiceHeader booking={booking} />
        <h1 className="text-[24px] font-bold leading-tight">Ready to close this service?</h1>
        <Card className="divide-y divide-line">
          {rows.map(([k, v]) => (
            <div key={k} className="flex items-start justify-between gap-4 px-4 py-3.5">
              <span className="shrink-0 text-[14px] text-muted">{k}</span>
              <span className={cx('break-words text-right text-[14px] font-semibold', v.tone === 'ink' ? 'text-ink' : toneCls(v.tone))}>{v.text}</span>
            </div>
          ))}
        </Card>
        {booking.closedAt && <p className="text-[13px] text-muted">This service was closed on {new Date(booking.closedAt).toLocaleString('en-GB')}.</p>}
      </div>
      <StickyCTA>
        <Button block onClick={close}>
          {booking.closedAt ? 'Close again' : 'Close service'}
        </Button>
      </StickyCTA>
    </div>
  );
}

/** Success screen after closing. */
export function Done() {
  const { id } = useParams();
  const booking = useBooking(id);
  const reminders = useStore((s) => s.reminders);
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  if (!booking) return <NotFound what="booking" />;

  const verified = booking.verification?.status === 'verified';
  const hasReminder = booking.reminder?.status === 'set' && !!reminders[booking.reminder.reminderId];
  const message = verified && hasReminder
    ? 'Your report and reminder are saved.'
    : verified
      ? 'Your report is saved.'
      : hasReminder
        ? 'Your reminder is saved.'
        : 'This service is closed.';

  const pdf = async () => {
    setBusy(true);
    try {
      const report = buildReport(booking);
      const { downloadReportPdf } = await import('../lib/pdf');
      const current = currentSummary(booking);
      await downloadReportPdf(report, { text: summaryTextFor(report, current), source: current?.source ?? 'template' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100dvh-24px)] flex-col px-6 pb-10 pt-2">
      <div className="-mx-2">
        <BackButton onClick={() => navigate('/', { replace: true })} />
      </div>
      <div className="h-8" />
      <div className="flex flex-1 flex-col items-center text-center">
        <span className="inline-flex h-24 w-24 animate-fadeIn items-center justify-center rounded-full bg-[#ECF8F0] text-[#15803D]">
          <CheckCircle2 size={52} strokeWidth={1.8} />
        </span>
        <h1 className="mt-6 text-[28px] font-bold">All done.</h1>
        <p className="mt-2 text-[16px] text-muted">{message}</p>
        <div className="mt-6 w-full">
          <ServiceHeader booking={booking} />
        </div>
      </div>
      <div className="mt-8 space-y-3">
        {verified && (
          <>
            <Link to={`/v/${booking.id}/report`} className="tap flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-brand px-5 text-[15px] font-semibold text-white">
              <FileText size={18} /> View report
            </Link>
            <Button block variant="outline" onClick={pdf} disabled={busy}>
              {busy ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />} Download PDF
            </Button>
          </>
        )}
        <Link
          to="/"
          replace
          className={cx(
            'tap flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-5 text-[15px] font-semibold',
            verified ? 'text-brand hover:bg-brand-soft' : 'bg-brand text-white',
          )}
        >
          <House size={18} /> Back to home
        </Link>
      </div>
    </div>
  );
}
