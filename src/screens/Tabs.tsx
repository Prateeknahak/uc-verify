import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BellRing, CalendarPlus, ClipboardList, Download, Trash2, ChevronRight, PencilLine, LogOut } from 'lucide-react';
import { getCategory, getService, reminderDefaults } from '../data/catalog';
import { useStore } from '../store/useStore';
import { formatDateTime, formatLong, formatMedium, todayISO } from '../lib/dates';
import { routeForBooking, statusLabel } from '../lib/bookingRoute';
import { buildIcs, downloadFile, googleCalendarUrl, reminderEvent } from '../lib/calendar';
import { emailConfigured, demoInboxStatus } from '../lib/sendEmail';
import { BackButton, Button, Card, EmptyState, Field, IconTile, cx, inputCls } from '../components/ui';
import { maskPhone } from './Auth';

function TabHeader({ title, sub }: { title: string; sub?: string }) {
  return (
    <header className="px-4 pb-3 pt-2">
      <BackButton fallback="/" />
      <h1 className="mt-1 text-[28px] font-bold">{title}</h1>
      {sub && <p className="text-[14px] text-muted">{sub}</p>}
    </header>
  );
}

export function Bookings() {
  const navigate = useNavigate();
  const bookings = useStore((s) => s.bookings);
  const order = useStore((s) => s.bookingOrder);
  const list = order.map((id) => bookings[id]).filter(Boolean);

  return (
    <div>
      <TabHeader title="Bookings" sub="Demo bookings and your verifications, saved on this device" />
      {list.length === 0 ? (
        <EmptyState
          icon={<ClipboardList size={28} />}
          title="No bookings yet"
          text="Book a demo service from Home, or verify a service you already had."
          action={
            <Link to="/" className="tap inline-flex min-h-[48px] items-center rounded-xl bg-brand px-5 font-semibold text-white">
              Go to Home
            </Link>
          }
        />
      ) : (
        <ul className="space-y-3 px-4 pb-4">
          {list.map((b) => {
            const c = getCategory(b.categoryId)!;
            const st = statusLabel(b);
            const good = st.includes('Verified');
            return (
              <li key={b.id} className="overflow-hidden rounded-card border border-line">
                <button
                  type="button"
                  onClick={() => navigate(routeForBooking(b))}
                  className="tap flex w-full items-center gap-3 p-3 text-left hover:bg-[#FAFAFA] active:bg-[#F5F5F5]"
                >
                  <IconTile category={c} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-semibold">{getService(b.serviceId)?.name}</span>
                    <span className="block truncate text-[12px] text-muted">
                      {b.kind === 'demo' ? b.id : 'Self-reported'} · {formatMedium(b.serviceDate)}
                      {b.sample ? ' · Sample' : ''}
                    </span>
                    <span
                      className={cx(
                        'mt-1 inline-block rounded-md px-2 py-0.5 text-[11px] font-semibold',
                        good ? 'bg-[#ECF8F0] text-[#166534]' : st.startsWith('Completed') ? 'bg-[#F0F0F0] text-[#404040]' : 'bg-[#FEF8E7] text-[#854D0E]',
                      )}
                    >
                      {st}
                    </span>
                  </span>
                  <ChevronRight size={18} className="text-muted" />
                </button>
                {b.verification?.status === 'verified' && (
                  <div className="flex items-center justify-between gap-2 border-t border-line pl-3">
                    <span className="truncate text-[12px] text-muted">
                      {b.verification.editedAt ? `Edited · ${formatDateTime(b.verification.editedAt)}` : 'Report ready'}
                    </span>
                    <Link
                      to={`/v/${b.id}/edit?from=bookings`}
                      className="tap inline-flex min-h-[44px] shrink-0 items-center gap-1 px-3 text-[13px] font-semibold text-brand hover:bg-brand-soft"
                    >
                      <PencilLine size={14} /> Edit
                    </Link>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function Reminders() {
  const reminders = useStore((s) => s.reminders);
  const removeReminder = useStore((s) => s.removeReminder);
  const list = Object.values(reminders).sort((a, b) => a.date.localeCompare(b.date));
  const today = todayISO();

  return (
    <div>
      <TabHeader title="Reminders" sub="One nudge per service, only when it’s due" />
      {list.length === 0 ? (
        <EmptyState icon={<BellRing size={28} />} title="No reminders yet" text="After a service, you can set a reminder for when it’s due again." />
      ) : (
        <ul className="space-y-3 px-4 pb-4">
          {list.map((r) => {
            const c = getCategory(r.categoryId)!;
            const d = reminderDefaults[r.categoryId];
            const ev = reminderEvent(r.serviceName, d.noun, r.date, d.reason);
            return (
              <li key={r.id}>
                <Card className="p-4">
                  <div className="flex items-start gap-3">
                    <IconTile category={c} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="text-[15px] font-semibold capitalize">{d.noun}</p>
                      <p className="text-[14px]">
                        <strong>{formatLong(r.date)}</strong>
                        {r.date < today && <span className="ml-1 text-[12px] text-warn">(due)</span>}
                      </p>
                      <p className="text-[12px] text-muted">
                        After {r.serviceName} · {r.intervalLabel}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <a
                      href={googleCalendarUrl(ev)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tap inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-line px-3 text-[13px] font-semibold"
                    >
                      <CalendarPlus size={16} /> Calendar
                    </a>
                    <button
                      type="button"
                      onClick={() => downloadFile(`reminder-${r.categoryId}-${r.date}.ics`, buildIcs(ev, r.id), 'text/calendar;charset=utf-8')}
                      className="tap inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-line px-3 text-[13px] font-semibold"
                    >
                      <Download size={16} /> .ics
                    </button>
                    <button
                      type="button"
                      onClick={() => removeReminder(r.id)}
                      className="tap ml-auto inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 text-[13px] font-semibold text-[#B91C1C] hover:bg-[#FDEEEE]"
                    >
                      <Trash2 size={16} /> Remove
                    </button>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function Account() {
  const navigate = useNavigate();
  const session = useStore((s) => s.session);
  const profile = useStore((s) => s.profile);
  const setProfile = useStore((s) => s.setProfile);
  const clearAll = useStore((s) => s.clearAll);
  const logout = useStore((s) => s.logout);
  const [confirming, setConfirming] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const user = session?.kind === 'user' ? session : undefined;
  const initials = (user?.name ?? 'G')
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="pb-4">
      <TabHeader title="Account" sub="Stored only on this phone" />
      <div className="space-y-4 px-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand-soft text-[18px] font-bold text-brand" aria-hidden>
              {initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[18px] font-bold">{user ? user.name : 'Guest'}</p>
              <p className="text-[14px] text-muted">{user ? `+91 ${maskPhone(user.phone)}` : 'Not signed in'}</p>
            </div>
          </div>
          {user ? (
            <Button block variant="outline" className="mt-4" onClick={() => setLoggingOut(true)}>
              <LogOut size={18} /> Log out
            </Button>
          ) : (
            <Button block className="mt-4" onClick={() => navigate('/signup')}>
              Sign up or log in
            </Button>
          )}
        </Card>

        <Card className="space-y-3 p-4">
          {!user && (
            <Field label="First name" htmlFor="acc-name">
              <input id="acc-name" className={inputCls} value={profile.name} onChange={(e) => setProfile({ name: e.target.value })} autoComplete="given-name" />
            </Field>
          )}
          <Field label="Email for reports" htmlFor="acc-email">
            <input id="acc-email" type="email" className={inputCls} value={profile.email} onChange={(e) => setProfile({ email: e.target.value })} autoComplete="email" />
          </Field>
        </Card>

        <Card className="divide-y divide-line">
          <div className="flex items-center justify-between gap-3 p-4">
            <span className="text-[14px]">Email sending</span>
            <span className={cx('text-[13px] font-semibold', emailConfigured ? 'text-[#15803D]' : 'text-muted')}>{emailConfigured ? 'On' : 'Demo mode'}</span>
          </div>
          <div className="flex items-center justify-between gap-3 p-4">
            <span className="text-[14px]">UC Quality Team copy</span>
            <span className={cx('text-[13px] font-semibold', demoInboxStatus === 'ok' ? 'text-[#15803D]' : 'text-muted')}>
              {demoInboxStatus === 'ok' ? 'Demo inbox set' : 'Not set'}
            </span>
          </div>
        </Card>

        <Card className="p-4 text-[14px] leading-relaxed text-[#404040]">
          <p className="font-semibold text-ink">About this prototype</p>
          <p className="mt-1">
            A concept for a 2-minute walk-through after a home service: check it, email it, remind it. It never books a real service, never contacts any
            professional, and is not affiliated with Urban Company. Prices, reviews and professionals are samples.
          </p>
        </Card>

        {!confirming ? (
          <Button block variant="outline" onClick={() => setConfirming(true)}>
            <Trash2 size={18} /> Clear all data on this device
          </Button>
        ) : (
          <Card className="p-4">
            <p className="text-[14px] font-semibold">Delete all bookings, reports and reminders from this device?</p>
            <div className="mt-3 flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setConfirming(false)}>
                Cancel
              </Button>
              <Button
                className="flex-1 !bg-[#B91C1C]"
                onClick={() => {
                  clearAll();
                  setConfirming(false);
                }}
              >
                Delete
              </Button>
            </div>
          </Card>
        )}
      </div>
      {loggingOut && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 pb-[calc(22px+env(safe-area-inset-bottom))] animate-fadeIn"
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-title"
        >
          <div className="w-full max-w-[430px] animate-sheetUp rounded-t-[24px] bg-white px-5 pb-6 pt-6">
            <p id="logout-title" className="text-[20px] font-bold">
              Log out?
            </p>
            <p className="mt-1 text-[15px] text-muted">Your saved reports stay on this phone.</p>
            <div className="mt-6 flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setLoggingOut(false)}>
                Cancel
              </Button>
              <Button
                className="flex-1"
                onClick={() => {
                  logout();
                  navigate('/welcome', { replace: true });
                }}
              >
                Log out
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
