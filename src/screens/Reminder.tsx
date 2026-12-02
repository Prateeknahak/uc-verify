import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BellRing, CalendarPlus, Download, ExternalLink } from 'lucide-react';
import { getCategory, getService, reminderDefaults } from '../data/catalog';
import { useBooking, useStore } from '../store/useStore';
import { addDays, addMonths, formatLong, todayISO } from '../lib/dates';
import { reminderId as newReminderId } from '../lib/ids';
import { buildIcs, downloadFile, googleCalendarUrl, reminderEvent } from '../lib/calendar';
import { reminderEmailHtml } from '../lib/report';
import { Button, Card, Chip, StickyCTA, TopBar, inputCls } from '../components/ui';
import { ServiceHeader } from '../components/ServiceHeader';
import { EmailBox } from '../components/EmailBox';
import NotFound from '../components/NotFound';
import type { Reminder as ReminderT } from '../store/types';

const INTERVALS = [1, 2, 3, 6, 12];
const label = (m: number) => (m === 12 ? '12 months' : `${m} month${m > 1 ? 's' : ''}`);

/** S13 */
export default function Reminder() {
  const { id } = useParams();
  const booking = useBooking(id);
  const navigate = useNavigate();
  const reminders = useStore((s) => s.reminders);
  const saveReminder = useStore((s) => s.saveReminder);
  const declineReminder = useStore((s) => s.declineReminder);
  const setReminderEmail = useStore((s) => s.setReminderEmail);
  const profileEmail = useStore((s) => s.profile.email);

  const existing = booking?.reminder?.status === 'set' ? reminders[booking.reminder.reminderId] : undefined;
  const defaults = booking ? reminderDefaults[booking.categoryId] : undefined;
  const scenarioMonths = booking?.scenario === 1 ? 3 : booking?.scenario === 2 ? 6 : undefined;

  const [months, setMonths] = useState<number | 'custom'>(() => {
    if (existing) {
      const m = INTERVALS.find((n) => booking && addMonths(booking.serviceDate, n) === existing.date);
      return m ?? 'custom';
    }
    return scenarioMonths ?? defaults?.months ?? 3;
  });
  const tomorrow = useMemo(() => addDays(todayISO(), 1), []);
  const [customDate, setCustomDate] = useState(existing?.date ?? '');

  if (!booking || !defaults) return <NotFound what="booking" />;

  const service = getService(booking.serviceId)!;
  const category = getCategory(booking.categoryId)!;
  const date = months === 'custom' ? customDate : addMonths(booking.serviceDate, months);
  const dateValid = !!date && date >= tomorrow;
  const intervalLabel = months === 'custom' ? 'Custom date' : label(months);
  const event = dateValid ? reminderEvent(service.name, defaults.noun, date, defaults.reason) : undefined;
  const calUrl = event ? googleCalendarUrl(event) : '#';

  /** Save (or update) the reminder for this booking and return it. */
  const save = (): ReminderT | undefined => {
    if (!dateValid) return undefined;
    const r: ReminderT = {
      id: existing?.id ?? newReminderId(),
      bookingId: booking.id,
      categoryId: booking.categoryId,
      serviceName: service.name,
      date,
      intervalLabel,
      createdAt: existing?.createdAt ?? Date.now(),
      email: existing?.date === date ? existing?.email : undefined,
    };
    saveReminder(r);
    return r;
  };

  const downloadIcs = () => {
    const r = save();
    if (!r || !event) return;
    downloadFile(`reminder-${category.id}-${date}.ics`, buildIcs(event, r.id), 'text/calendar;charset=utf-8');
  };

  const cont = () => {
    if (!save()) return;
    navigate(`/v/${booking.id}/close`);
  };
  const decline = () => {
    declineReminder(booking.id);
    navigate(`/v/${booking.id}/close`);
  };

  return (
    <div className="pb-40">
      <TopBar title="Reminder" fallback={booking.verification?.status === 'verified' ? `/v/${booking.id}/report` : `/v/${booking.id}/intro`} />
      <div className="space-y-4 px-4 pt-4">
        <ServiceHeader booking={booking} />

        <div>
          <h1 className="text-[26px] font-bold leading-tight">Want a nudge when it’s due again?</h1>
          <p className="mt-2 text-[15px] text-muted">One reminder, only when it’s due. Nothing else.</p>
        </div>

        <Card className="p-4">
          <p className="text-[13px] font-semibold uppercase tracking-wide text-brand">Suggested: every {label(defaults.months)}</p>
          <p className="mt-1 text-[14px] text-[#404040]">{defaults.reason}.</p>

          <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label="Reminder interval">
            {INTERVALS.map((m) => (
              <Chip key={m} selected={months === m} onClick={() => setMonths(m)} className="min-w-[64px]">
                {m === 12 ? '12 mo' : `${m} mo`}
              </Chip>
            ))}
            <Chip selected={months === 'custom'} onClick={() => setMonths('custom')}>
              Custom date
            </Chip>
          </div>

          {months === 'custom' && (
            <div className="mt-3">
              <label htmlFor="custom-date" className="mb-1.5 block text-[14px] font-medium">
                Pick a date
              </label>
              <input id="custom-date" type="date" min={tomorrow} className={inputCls} value={customDate} onChange={(e) => setCustomDate(e.target.value)} />
              {customDate && !dateValid && <p className="mt-1 text-[13px] text-[#B91C1C]">Pick a date after today.</p>}
            </div>
          )}

          <div className="mt-4 flex items-center gap-3 rounded-xl bg-brand-soft px-3 py-3">
            <BellRing size={20} className="shrink-0 text-brand" />
            <p className="text-[15px]" aria-live="polite">
              {dateValid ? (
                <>
                  Your next {defaults.noun} reminder: <strong>{formatLong(date)}</strong>
                </>
              ) : date && date < tomorrow ? (
                'That date has already passed. Pick a longer interval or a custom date.'
              ) : (
                'Choose a date for your reminder'
              )}
            </p>
          </div>
          {months !== 'custom' && <p className="mt-2 text-[12px] text-muted">Counted from your service date, {formatLong(booking.serviceDate)}.</p>}
        </Card>

        <Card className="space-y-3 p-4">
          <a
            href={calUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              if (!save()) e.preventDefault();
            }}
            aria-disabled={!dateValid}
            className={`tap flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-line px-4 text-[15px] font-semibold ${
              dateValid ? 'text-ink hover:bg-[#FAFAFA]' : 'pointer-events-none opacity-50'
            }`}
          >
            <CalendarPlus size={18} /> Add to Google Calendar <ExternalLink size={14} className="text-muted" />
          </a>
          <Button block variant="outline" onClick={downloadIcs} disabled={!dateValid}>
            <Download size={18} /> Download .ics
          </Button>
          <div className="border-t border-line pt-3">
            <EmailBox
              idPrefix="reminder"
              initialEmail={booking.email?.to ?? profileEmail}
              status={existing?.date === date ? existing?.email : undefined}
              buttonLabel="Email me a confirmation"
              disabled={!dateValid}
              build={() => {
                const r = save();
                return {
                  subject: `Reminder saved: ${defaults.noun} on ${formatLong(r?.date ?? date)}`,
                  html: reminderEmailHtml({ serviceName: defaults.noun, dateText: formatLong(date), reason: defaults.reason, calendarUrl: calUrl }),
                };
              }}
              onResult={(s) => {
                const rid = useStore.getState().bookings[booking.id]?.reminder;
                if (rid?.status === 'set') setReminderEmail(rid.reminderId, s);
              }}
            />
          </div>
        </Card>
      </div>

      <StickyCTA className="flex-col !gap-1">
        <Button block onClick={cont} disabled={!dateValid}>
          Save reminder &amp; continue
        </Button>
        <button type="button" onClick={decline} className="tap min-h-[44px] w-full text-[14px] font-semibold text-muted hover:underline">
          No, maybe later
        </button>
      </StickyCTA>
    </div>
  );
}
