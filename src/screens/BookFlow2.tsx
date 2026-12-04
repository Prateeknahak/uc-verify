import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { CalendarDays, CheckCircle2, Clock, MapPin, Plus, UserRound, Wrench, ChevronRight } from 'lucide-react';
import { getCategory, getChecklist, getService } from '../data/catalog';
import { useBooking, useStore } from '../store/useStore';
import type { Address as AddressT } from '../store/types';
import { formatLong, formatTime, todayISO } from '../lib/dates';
import { demoBookingId, randomCode } from '../lib/ids';
import { BackButton, Button, Card, DemoTag, Field, IconTile, StickyCTA, TopBar, cx, inputCls } from '../components/ui';
import NotFound from '../components/NotFound';
import { rupees } from './BookFlow';

export const addressText = (a: AddressT) => [a.flat, a.building, a.street, a.landmark && `Landmark: ${a.landmark}`].filter(Boolean).join(', ');

/** Illustrative tax line, shown only to make the summary look realistic. */
const taxesFor = (price: number) => Math.round(price * 0.18);

/** S5 */
export function AddressScreen() {
  const navigate = useNavigate();
  const addresses = useStore((s) => s.addresses);
  const addAddress = useStore((s) => s.addAddress);
  const draft = useStore((s) => s.draft);
  const setDraft = useStore((s) => s.setDraft);
  const [selected, setSelected] = useState(draft.addressId ?? addresses[0]?.id);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ flat: '', building: '', street: '', landmark: '', instructions: '' });
  const [touched, setTouched] = useState(false);

  // Reached by the back gesture after a booking was confirmed (draft cleared): go Home instead of a dead end.
  if (!draft.serviceId || !draft.date) return <Navigate to="/" replace />;

  const errors = {
    flat: !form.flat.trim() ? 'Enter your flat or house number' : '',
    building: !form.building.trim() ? 'Enter the building or society name' : '',
    street: form.street.trim().length < 3 ? 'Enter the street and area' : '',
  };
  const formValid = !errors.flat && !errors.building && !errors.street;

  const save = () => {
    setTouched(true);
    if (!formValid) return;
    const a: AddressT = {
      id: `addr-${randomCode(5)}`,
      label: 'Other',
      flat: form.flat.trim(),
      building: form.building.trim(),
      street: form.street.trim(),
      landmark: form.landmark.trim() || undefined,
      instructions: form.instructions.trim() || undefined,
    };
    addAddress(a);
    setSelected(a.id);
    setAdding(false);
    setForm({ flat: '', building: '', street: '', landmark: '', instructions: '' });
    setTouched(false);
  };

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="pb-28">
      <TopBar title="Select address" />
      <div className="px-4 pt-3">
        <DemoTag />
        <ul className="mt-4 space-y-3" role="radiogroup" aria-label="Saved addresses">
          {addresses.map((a) => {
            const sel = selected === a.id;
            return (
              <li key={a.id}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={sel}
                  onClick={() => setSelected(a.id)}
                  className={cx('tap flex w-full items-start gap-3 rounded-card border p-4 text-left transition-colors', sel ? 'border-brand bg-[#FBFAFF]' : 'border-line')}
                >
                  <MapPin size={20} className="mt-0.5 shrink-0 text-muted" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-semibold">{a.label}</span>
                    <span className="block text-[14px] text-muted">{addressText(a)}</span>
                    {a.instructions && <span className="mt-1 block text-[12px] text-muted">Note: {a.instructions}</span>}
                  </span>
                  <span className={cx('mt-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2', sel ? 'border-brand' : 'border-[#BDBDBD]')}>
                    {sel && <span className="h-3 w-3 rounded-full bg-brand" />}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        {!adding ? (
          <button type="button" onClick={() => setAdding(true)} className="tap mt-4 inline-flex min-h-[48px] items-center gap-2 text-[15px] font-semibold text-brand">
            <Plus size={20} /> Add new address
          </button>
        ) : (
          <Card className="mt-4 space-y-3 p-4">
            <p className="text-[16px] font-bold">New address</p>
            <Field label="Flat / house no." htmlFor="flat" error={touched ? errors.flat : ''}>
              <input id="flat" className={inputCls} value={form.flat} onChange={set('flat')} autoComplete="address-line1" />
            </Field>
            <Field label="Building / society" htmlFor="building" error={touched ? errors.building : ''}>
              <input id="building" className={inputCls} value={form.building} onChange={set('building')} />
            </Field>
            <Field label="Street & area" htmlFor="street" error={touched ? errors.street : ''}>
              <input id="street" className={inputCls} value={form.street} onChange={set('street')} autoComplete="address-line2" />
            </Field>
            <Field label="Landmark (optional)" htmlFor="landmark">
              <input id="landmark" className={inputCls} value={form.landmark} onChange={set('landmark')} />
            </Field>
            <Field label="Instructions for the professional (optional)" htmlFor="instructions">
              <input id="instructions" className={inputCls} value={form.instructions} onChange={set('instructions')} placeholder="e.g. Ring the bell twice" />
            </Field>
            <div className="flex gap-2 pt-1">
              <Button variant="outline" className="flex-1" onClick={() => setAdding(false)}>
                Cancel
              </Button>
              <Button className="flex-1" onClick={save}>
                Save address
              </Button>
            </div>
          </Card>
        )}
      </div>
      <StickyCTA>
        <Button
          block
          disabled={!selected || adding}
          onClick={() => {
            setDraft({ addressId: selected });
            navigate('/book/summary');
          }}
        >
          Proceed
        </Button>
      </StickyCTA>
    </div>
  );
}

/** S6 */
export function Summary() {
  const navigate = useNavigate();
  const draft = useStore((s) => s.draft);
  const addresses = useStore((s) => s.addresses);
  const profile = useStore((s) => s.profile);
  const setProfile = useStore((s) => s.setProfile);
  const addBooking = useStore((s) => s.addBooking);
  const resetDraft = useStore((s) => s.resetDraft);
  const [name, setName] = useState(profile.name);
  const [touched, setTouched] = useState(false);

  const service = getService(draft.serviceId ?? '');
  const address = addresses.find((a) => a.id === draft.addressId);
  if (!service || !draft.date || !draft.time || !address) return <Navigate to="/" replace />;
  const category = getCategory(service.categoryId)!;
  const taxes = taxesFor(service.price);
  const total = service.price + taxes;
  const nameError = touched && !name.trim() ? 'Please enter your first name' : '';

  const confirm = () => {
    setTouched(true);
    if (!name.trim()) return;
    const id = demoBookingId();
    const pro = draft.proName === 'Best available professional' || !draft.proName ? 'Sameer S.' : draft.proName;
    setProfile({ name: name.trim() });
    addBooking({
      id,
      kind: 'demo',
      categoryId: service.categoryId,
      serviceId: service.id,
      customerName: name.trim(),
      proName: pro,
      serviceDate: draft.date!,
      scheduledDate: draft.date,
      slotTime: draft.time,
      address: addressText(address),
      price: total,
      status: 'scheduled',
      createdAt: Date.now(),
    });
    resetDraft();
    navigate(`/booked/${id}`, { replace: true });
  };

  return (
    <div className="pb-28">
      <TopBar title="Summary" />
      <div className="space-y-4 px-4 pt-3">
        <DemoTag />
        <Card className="flex items-center gap-3 p-4">
          <IconTile category={category} />
          <div className="min-w-0 flex-1">
            <p className="text-[16px] font-semibold">{service.name}</p>
            <p className="text-[13px] text-muted">{category.name}</p>
          </div>
          <p className="text-[15px] font-semibold">{rupees(service.price)}</p>
        </Card>

        <Card className="divide-y divide-line">
          {[
            { icon: UserRound, k: 'Professional', v: draft.proName ?? 'Best available professional' },
            { icon: CalendarDays, k: 'Date & time', v: `${formatLong(draft.date)}, ${draft.time}` },
            { icon: MapPin, k: 'Address', v: addressText(address) },
          ].map(({ icon: Icon, k, v }) => (
            <div key={k} className="flex gap-3 p-4">
              <Icon size={20} className="mt-0.5 shrink-0 text-muted" />
              <div className="min-w-0">
                <p className="text-[13px] text-muted">{k}</p>
                <p className="text-[15px] font-medium">{v}</p>
              </div>
            </div>
          ))}
        </Card>

        <Card className="p-4">
          <Field label="Booking for (your first name)" htmlFor="sum-name" error={nameError}>
            <input id="sum-name" className={inputCls} value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" placeholder="e.g. Asha" maxLength={40} />
          </Field>
        </Card>

        <Card className="p-4">
          <p className="text-[16px] font-bold">Payment summary</p>
          <div className="mt-3 space-y-2 text-[14px]">
            <div className="flex justify-between">
              <span className="text-[#404040]">Item total</span>
              <span>{rupees(service.price)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#404040]">Taxes and fee</span>
              <span>{rupees(taxes)}</span>
            </div>
            <div className="flex justify-between border-t border-line pt-2 text-[16px] font-bold">
              <span>Total</span>
              <span>{rupees(total)}</span>
            </div>
          </div>
          <p className="mt-3 text-[12px] text-muted">Illustrative prices. Nothing is charged and no real service is booked.</p>
        </Card>
      </div>
      <StickyCTA>
        <div className="min-w-0">
          <p className="text-[18px] font-bold">{rupees(total)}</p>
          <p className="text-[12px] text-muted">Total (illustrative)</p>
        </div>
        <Button className="flex-1" onClick={confirm}>
          Confirm demo booking
        </Button>
      </StickyCTA>
    </div>
  );
}

/** Success after confirming a demo booking. */
export function Booked() {
  const { id } = useParams();
  const navigate = useNavigate();
  const booking = useBooking(id);
  if (!booking) return <NotFound what="booking" />;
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
        <h1 className="mt-6 text-[26px] font-bold">Booking confirmed</h1>
        <p className="mt-1 text-[15px] text-muted">{getService(booking.serviceId)?.name}</p>
        <div className="mt-6 rounded-card border border-dashed border-[#BDBDBD] px-6 py-4">
          <p className="text-[12px] uppercase tracking-wide text-muted">Booking ID</p>
          <p className="mt-1 font-mono text-[24px] font-bold tracking-wider">{booking.id}</p>
        </div>
        <DemoTag className="mt-6" />
      </div>
      <Link to={`/booking/${booking.id}`} replace className="tap flex min-h-[52px] items-center justify-center rounded-xl bg-brand text-[16px] font-semibold text-white">
        View booking
      </Link>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const cls =
    status === 'Scheduled'
      ? 'bg-[#E6F1FD] text-[#1D4ED8]'
      : status === 'In progress'
        ? 'bg-[#FEF8E7] text-[#854D0E]'
        : 'bg-[#ECF8F0] text-[#166534]';
  return <span className={cx('rounded-full px-3 py-1 text-[12px] font-semibold', cls)}>{status}</span>;
}

/** S7 */
export function BookingDetail() {
  const { id } = useParams();
  const booking = useBooking(id);
  const navigate = useNavigate();
  const updateBooking = useStore((s) => s.updateBooking);
  if (!booking) return <NotFound what="booking" />;
  const service = getService(booking.serviceId)!;
  const category = getCategory(booking.categoryId)!;
  const status = booking.status === 'scheduled' ? 'Scheduled' : booking.status === 'in_progress' ? 'In progress' : 'Completed';

  const start = () => {
    // The demo jumps straight to the service day, so the service date becomes today.
    updateBooking(booking.id, { status: 'in_progress', startedAt: Date.now(), serviceDate: todayISO() });
    navigate(`/booking/${booking.id}/live`);
  };

  return (
    <div className="pb-28">
      <TopBar title="Booking details" fallback="/bookings" />
      <div className="space-y-4 px-4 pt-3">
        <DemoTag />
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[15px] font-bold">{booking.id}</p>
            <StatusPill status={status} />
          </div>
          <div className="mt-4 flex items-center gap-3">
            <IconTile category={category} />
            <div>
              <p className="text-[17px] font-semibold">{service.name}</p>
              <p className="text-[13px] text-muted">{category.name}</p>
            </div>
          </div>
        </Card>
        <Card className="divide-y divide-line">
          {[
            { icon: UserRound, k: 'Professional', v: `${booking.proName} (sample)` },
            { icon: CalendarDays, k: 'Date & time', v: `${formatLong(booking.scheduledDate ?? booking.serviceDate)}, ${booking.slotTime ?? ''}` },
            { icon: MapPin, k: 'Address', v: booking.address ?? '' },
            ...(booking.price ? [{ icon: Wrench, k: 'Total (illustrative)', v: rupees(booking.price) }] : []),
          ].map(({ icon: Icon, k, v }) => (
            <div key={k} className="flex gap-3 p-4">
              <Icon size={20} className="mt-0.5 shrink-0 text-muted" />
              <div className="min-w-0">
                <p className="text-[13px] text-muted">{k}</p>
                <p className="text-[15px] font-medium">{v}</p>
              </div>
            </div>
          ))}
        </Card>
        {booking.status === 'scheduled' && (
          <p className="px-1 text-[13px] text-muted">In the demo, “Start service” skips ahead to the day of the service.</p>
        )}
      </div>
      <StickyCTA>
        {booking.status === 'scheduled' ? (
          <Button block onClick={start}>
            Start service (demo)
          </Button>
        ) : booking.status === 'in_progress' && !booking.finishedAt ? (
          <Button block onClick={() => navigate(`/booking/${booking.id}/live`)}>
            Go to service in progress
          </Button>
        ) : (
          <Button block onClick={() => navigate(booking.verification?.status === 'verified' ? `/v/${booking.id}/report` : `/v/${booking.id}/intro`)}>
            {booking.verification?.status === 'verified' ? 'View report' : 'Continue'} <ChevronRight size={18} />
          </Button>
        )}
      </StickyCTA>
    </div>
  );
}

function useElapsed(since?: number) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  if (!since) return '';
  const s = Math.max(0, Math.floor((now - since) / 1000));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

/** S8: the service is happening. The checklist is deliberately not shown yet. */
export function InProgress() {
  const { id } = useParams();
  const booking = useBooking(id);
  const navigate = useNavigate();
  const updateBooking = useStore((s) => s.updateBooking);
  const elapsed = useElapsed(booking?.startedAt);
  if (!booking) return <NotFound what="booking" />;
  const service = getService(booking.serviceId)!;
  const category = getCategory(booking.categoryId)!;
  const steps = getChecklist(booking.serviceId).filter((i) => i.section === 'tasks').length;

  const next = () => {
    updateBooking(booking.id, { finishedAt: booking.finishedAt ?? Date.now() });
    navigate(`/v/${booking.id}/intro`);
  };

  return (
    <div className="pb-36">
      <TopBar title={booking.id} fallback={`/booking/${booking.id}`} />
      <div className="space-y-4 px-4 pt-3">
        <DemoTag />
        <div className="rounded-card bg-gradient-to-br from-[#F1ECFD] to-[#FBFAFF] p-5">
          <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-[12px] font-semibold text-brand">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-60" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-brand" />
            </span>
            Live
          </span>
          <h1 className="mt-3 text-[24px] font-bold leading-tight">Your service is in progress</h1>
          <p className="mt-1 text-[14px] text-[#5C5C5C]">{service.name}</p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-white p-3">
              <p className="flex items-center gap-1 text-[12px] text-muted">
                <Clock size={12} /> Started at
              </p>
              <p className="text-[17px] font-bold">{booking.startedAt ? formatTime(booking.startedAt) : '—'}</p>
            </div>
            <div className="rounded-xl bg-white p-3">
              <p className="text-[12px] text-muted">Time elapsed</p>
              <p className="font-mono text-[17px] font-bold" aria-live="off">
                {elapsed}
              </p>
            </div>
          </div>
        </div>

        <Card className="flex items-center gap-3 p-4">
          <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#EEF0F3] text-[18px] font-bold text-[#475569]">
            {(booking.proName ?? 'P').split(' ').map((w) => w[0]).join('').slice(0, 2)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[16px] font-semibold">{booking.proName} (sample)</p>
            <p className="text-[13px] text-muted">{category.name} professional</p>
          </div>
        </Card>

        <p className="px-1 text-[14px] text-muted">
          When the work looks finished, tap Next. You’ll check the {steps}+ promised tasks before the professional leaves.
        </p>
      </div>
      <StickyCTA>
        <Button block className="min-h-[56px] text-[16px]" onClick={next}>
          Service finished? Next
        </Button>
      </StickyCTA>
    </div>
  );
}
