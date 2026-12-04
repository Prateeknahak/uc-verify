import { useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Check, ShieldCheck, Star, UserRound, Zap, RotateCcw, Receipt } from 'lucide-react';
import { getCategory, getChecklist, getService, samplePros, servicesFor, WARRANTY_DAYS, type Service } from '../data/catalog';
import { useStore } from '../store/useStore';
import { addDays, dayMonth, todayISO, weekdayShort } from '../lib/dates';
import { Button, Card, DemoTag, IconTile, SheetPage, StickyCTA, Timeline, TopBar, cx, useBack } from '../components/ui';
import NotFound from '../components/NotFound';

export const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`;
const durationText = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} hr${m >= 120 ? 's' : ''}${m % 60 ? ` ${m % 60} mins` : ''}` : `${m} mins`);

function RatingLine({ s }: { s: Service }) {
  return (
    <p className="flex items-center gap-1 text-[13px] text-[#5C5C5C]">
      <Star size={13} className="fill-[#5C5C5C] text-[#5C5C5C]" /> {s.rating} ({s.reviews} reviews)
    </p>
  );
}

/** S2: services in a category. */
export function ServiceList() {
  const { catId } = useParams();
  const category = getCategory(catId ?? '');
  const navigate = useNavigate();
  const draft = useStore((s) => s.draft);
  const setDraft = useStore((s) => s.setDraft);
  if (!category) return <NotFound what="category" />;
  const list = servicesFor(category.id);
  const added = draft.serviceId ? getService(draft.serviceId) : undefined;
  const addedHere = added && added.categoryId === category.id ? added : undefined;

  return (
    <div className={cx(addedHere ? 'pb-28' : 'pb-6')}>
      <TopBar title={category.name} />
      <div className="px-4 pt-3">
        <DemoTag />
        <div className="mt-4 flex items-center gap-3">
          <IconTile category={category} size="lg" />
          <div>
            <h1 className="text-[24px] font-bold leading-tight">{category.name}</h1>
            <p className="text-[13px] text-muted">{list.length} services · illustrative prices</p>
          </div>
        </div>
      </div>
      <ul className="mt-4 divide-y divide-line border-y border-line">
        {list.map((s) => {
          const isAdded = draft.serviceId === s.id;
          return (
            <li key={s.id} className="flex gap-4 px-4 py-5">
              <div className="min-w-0 flex-1">
                <h2 className="text-[16px] font-semibold leading-snug">{s.name}</h2>
                <div className="mt-1">
                  <RatingLine s={s} />
                </div>
                <p className="mt-1 text-[14px]">
                  <span className="font-semibold">Starts at {rupees(s.price)}</span>
                  <span className="text-muted"> · {durationText(s.durationMins)}</span>
                </p>
                <p className="mt-2 text-[13px] text-muted">{s.description}</p>
                <Link to={`/s/${s.id}`} className="tap mt-2 inline-flex min-h-[44px] items-center text-[14px] font-semibold text-brand">
                  View details
                </Link>
              </div>
              <div className="flex w-[104px] shrink-0 flex-col items-center">
                <span className="flex h-[88px] w-[104px] items-center justify-center rounded-xl" style={{ background: category.tile.bg, color: category.tile.fg }} aria-hidden>
                  <category.icon size={40} strokeWidth={1.5} />
                </span>
                <button
                  type="button"
                  onClick={() => setDraft({ serviceId: isAdded ? undefined : s.id })}
                  aria-pressed={isAdded}
                  className={cx(
                    'tap -mt-4 min-h-[40px] min-w-[84px] rounded-lg border px-4 text-[14px] font-semibold shadow-sm transition-colors',
                    isAdded ? 'border-brand bg-brand text-white' : 'border-line bg-white text-brand',
                  )}
                >
                  {isAdded ? (
                    <span className="inline-flex items-center gap-1">
                      <Check size={14} /> Added
                    </span>
                  ) : (
                    'Add'
                  )}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      {addedHere && (
        <StickyCTA>
          <div className="min-w-0 flex-1">
            <p className="text-[16px] font-bold">{rupees(addedHere.price)}</p>
            <p className="truncate text-[12px] text-muted">{addedHere.name}</p>
          </div>
          <Button className="min-w-[140px]" onClick={() => navigate('/book/slot')}>
            Continue
          </Button>
        </StickyCTA>
      )}
    </div>
  );
}

const SAMPLE_REVIEWS = [
  { name: 'Meera', rating: 5, text: 'Explained everything before starting and cleaned up after. Very neat work.' },
  { name: 'Arjun', rating: 4, text: 'Good job overall. Had to remind them about one item, fixed right away.' },
  { name: 'Farah', rating: 5, text: 'On time, polite and careful with the furniture.' },
];

/** S3: service details as a bottom sheet with the numbered package timeline. */
export function ServiceDetails() {
  const { serviceId } = useParams();
  const service = getService(serviceId ?? '');
  const navigate = useNavigate();
  const back = useBack(service ? `/c/${service.categoryId}` : '/');
  const setDraft = useStore((s) => s.setDraft);
  if (!service) return <NotFound what="service" />;
  const category = getCategory(service.categoryId)!;
  const steps = getChecklist(service.id).map((i) => ({ title: i.label, text: i.howToCheck }));

  return (
    <SheetPage onClose={back} peek={category.name}>
      <div className="px-5 pb-32 pt-6">
        <DemoTag />
        <div className="mt-4 flex items-start gap-4">
          <div className="min-w-0 flex-1">
            <h1 className="text-[24px] font-bold leading-tight">{service.name}</h1>
            <div className="mt-1">
              <RatingLine s={service} />
            </div>
            <p className="mt-1 text-[14px]">
              <span className="font-semibold">Starts at {rupees(service.price)}</span>
              <span className="text-muted"> · {durationText(service.durationMins)}</span>
            </p>
          </div>
          <IconTile category={category} size="lg" />
        </div>
        <p className="mt-3 text-[14px] text-muted">{service.description}</p>

        <h2 className="mt-7 text-[20px] font-bold">What’s included</h2>
        <p className="mb-5 mt-1 text-[13px] text-muted">You’ll tick these off in the 2-minute check at the end.</p>
        <Timeline steps={steps} />

        <h2 className="mt-8 text-[20px] font-bold">Service terms</h2>
        <Card className="mt-3 divide-y divide-line">
          {[
            { icon: ShieldCheck, title: `${WARRANTY_DAYS}-day warranty`, text: 'If an issue comes back within 30 days, the work is redone (illustrative).' },
            { icon: RotateCcw, title: 'Fix it before they leave', text: 'Anything flagged in your check can be fixed on the spot.' },
            { icon: Receipt, title: 'Spare parts', text: 'Any parts are listed on the bill separately (illustrative).' },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex gap-3 p-4">
              <Icon size={20} className="mt-0.5 shrink-0 text-[#15803D]" />
              <div>
                <p className="text-[15px] font-semibold">{title}</p>
                <p className="text-[13px] text-muted">{text}</p>
              </div>
            </div>
          ))}
        </Card>

        <div className="mt-8 flex items-center gap-2">
          <h2 className="text-[20px] font-bold">Reviews</h2>
          <span className="rounded-md bg-[#F0F0F0] px-2 py-0.5 text-[11px] font-medium text-muted">Sample</span>
        </div>
        <ul className="mt-3 space-y-3">
          {SAMPLE_REVIEWS.map((r) => (
            <li key={r.name} className="rounded-card border border-line p-4">
              <div className="flex items-center justify-between">
                <p className="text-[15px] font-semibold">{r.name}</p>
                <span className="inline-flex items-center gap-1 rounded-md bg-[#ECF8F0] px-2 py-0.5 text-[12px] font-semibold text-[#166534]">
                  <Star size={11} className="fill-current" /> {r.rating}
                </span>
              </div>
              <p className="mt-1 text-[14px] text-[#404040]">{r.text}</p>
              <p className="mt-2 text-[11px] text-muted">Sample review written for the prototype</p>
            </li>
          ))}
        </ul>
      </div>
      <StickyCTA>
        <div className="min-w-0 flex-1">
          <p className="text-[18px] font-bold">{rupees(service.price)}</p>
          <p className="text-[12px] text-muted">Illustrative price</p>
        </div>
        <Button
          className="min-w-[160px]"
          onClick={() => {
            setDraft({ serviceId: service.id });
            navigate('/book/slot');
          }}
        >
          Book (demo)
        </Button>
      </StickyCTA>
    </SheetPage>
  );
}

const TIME_GROUPS = [
  { label: 'Morning', times: ['9:00 AM', '10:30 AM'] },
  { label: 'Afternoon', times: ['12:30 PM', '2:00 PM', '3:30 PM'] },
  { label: 'Evening', times: ['5:00 PM', '6:30 PM'] },
];

/** S4: professional + date & time slot, as a bottom sheet. */
export function Slot() {
  const navigate = useNavigate();
  const back = useBack('/');
  const draft = useStore((s) => s.draft);
  const setDraft = useStore((s) => s.setDraft);
  const service = getService(draft.serviceId ?? '');
  const dates = useMemo(() => Array.from({ length: 5 }, (_, i) => addDays(todayISO(), i)), []);
  const [pro, setPro] = useState(draft.proName ?? samplePros[0].name);
  const [date, setDate] = useState<string | undefined>(draft.date && dates.includes(draft.date) ? draft.date : undefined);
  const [time, setTime] = useState<string | undefined>(draft.date && dates.includes(draft.date) ? draft.time : undefined);

  if (!service) return <Navigate to="/" replace />;
  const ready = !!date && !!time;

  return (
    <SheetPage onClose={back} peek="Your booking" title={service.name}>
      <div className="pb-32">
        <div className="px-5 pt-4">
          <DemoTag />
        </div>
        <section className="border-b-8 border-[#F5F5F5] px-5 pb-6 pt-5">
          <h2 className="text-[20px] font-semibold">Select a professional</h2>
          <div className="mt-4 flex gap-6" role="radiogroup" aria-label="Professional">
            {samplePros.map((p) => {
              const sel = pro === p.name;
              return (
                <button key={p.id} type="button" role="radio" aria-checked={sel} onClick={() => setPro(p.name)} className="tap flex w-[120px] flex-col items-center text-center">
                  <span
                    className={cx(
                      'relative flex h-[104px] w-[104px] items-center justify-center rounded-2xl border-[3px] transition-colors',
                      sel ? 'border-brand' : 'border-transparent',
                      p.id === 'best' ? 'bg-[#FFF3E6]' : 'bg-[#EEF0F3]',
                    )}
                  >
                    {p.id === 'best' ? (
                      <UserRound size={56} className="text-[#2B2B2B]" strokeWidth={1.5} />
                    ) : (
                      <span className="text-[30px] font-bold text-[#475569]">RK</span>
                    )}
                    <span
                      className={cx(
                        'absolute -right-2.5 -top-2.5 inline-flex h-7 w-7 items-center justify-center rounded-full border-2',
                        sel ? 'border-brand bg-brand text-white' : 'border-[#BDBDBD] bg-white',
                      )}
                    >
                      {sel && <Check size={16} strokeWidth={3} />}
                    </span>
                  </span>
                  <span className="mt-2 text-[15px] leading-tight">{p.id === 'best' ? 'Best available professional' : `${p.name} (sample)`}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="px-5 pt-6">
          <h2 className="text-[20px] font-semibold">When should the professional arrive?</h2>
          <div className="mt-4 rounded-card border border-line p-4 opacity-70">
            <span className="inline-flex items-center gap-1 rounded-md bg-[#F0F0F0] px-2 py-1 text-[12px] text-muted">
              <Zap size={12} /> Instant
            </span>
            <p className="mt-2 text-[16px] text-muted">In 30 mins</p>
            <p className="text-[14px] text-warn">Unavailable at the moment</p>
          </div>

          <div className="mt-4 rounded-card border border-line p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[17px] font-semibold">Schedule for later</p>
                <p className="text-[14px] text-muted">Select your preferred day &amp; time</p>
              </div>
              <span className="mt-1 inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-ink" aria-hidden>
                <span className="h-3 w-3 rounded-full bg-ink" />
              </span>
            </div>

            <div className="no-scrollbar -mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1" role="radiogroup" aria-label="Date">
              {dates.map((d) => {
                const sel = date === d;
                return (
                  <button
                    key={d}
                    type="button"
                    role="radio"
                    aria-checked={sel}
                    onClick={() => setDate(d)}
                    className={cx(
                      'tap flex min-h-[64px] min-w-[64px] flex-col items-center justify-center rounded-xl border px-2 transition-colors',
                      sel ? 'border-brand bg-brand-soft text-brand' : 'border-line',
                    )}
                  >
                    <span className="text-[12px] text-muted">{d === dates[0] ? 'Today' : weekdayShort(d)}</span>
                    <span className="text-[15px] font-semibold">{dayMonth(d)}</span>
                  </button>
                );
              })}
            </div>

            {TIME_GROUPS.map((g) => (
              <div key={g.label} className="mt-4">
                <p className="text-[13px] font-medium text-muted">{g.label}</p>
                <div className="mt-2 grid grid-cols-3 gap-2" role="radiogroup" aria-label={`${g.label} times`}>
                  {g.times.map((t) => {
                    const sel = time === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        role="radio"
                        aria-checked={sel}
                        disabled={!date}
                        onClick={() => setTime(t)}
                        className={cx(
                          'tap min-h-[44px] rounded-xl border text-[14px] font-medium transition-colors disabled:opacity-40',
                          sel ? 'border-brand bg-brand-soft text-brand' : 'border-line',
                        )}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            {!date && <p className="mt-3 text-[12px] text-muted">Pick a day first.</p>}
          </div>
        </section>
      </div>
      <StickyCTA>
        <Button
          block
          disabled={!ready}
          onClick={() => {
            setDraft({ proName: pro, date, time });
            navigate('/book/address');
          }}
        >
          Confirm
        </Button>
      </StickyCTA>
    </SheetPage>
  );
}

