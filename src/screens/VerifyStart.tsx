import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CalendarDays, ChevronRight } from 'lucide-react';
import { categories, getCategory, getService, servicesFor, type CategoryId } from '../data/catalog';
import { useStore } from '../store/useStore';
import { todayISO, formatLong } from '../lib/dates';
import { selfReportId } from '../lib/ids';
import { Button, Card, Field, IconTile, StickyCTA, TopBar, inputCls } from '../components/ui';

/** Path A: pick the service you actually had, then go straight into the walk-through. */
export default function VerifyStart() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const preset = getService(params.get('service') ?? '');
  const profile = useStore((s) => s.profile);
  const addBooking = useStore((s) => s.addBooking);
  const setProfile = useStore((s) => s.setProfile);

  const [categoryId, setCategoryId] = useState<CategoryId | undefined>(preset?.categoryId);
  const [serviceId, setServiceId] = useState<string | undefined>(preset?.id);
  const [name, setName] = useState(profile.name);
  const [date, setDate] = useState(todayISO());
  const [pro, setPro] = useState('');
  const [touched, setTouched] = useState(false);

  const step = !categoryId ? 1 : !serviceId ? 2 : 3;
  const category = categoryId ? getCategory(categoryId) : undefined;
  const service = serviceId ? getService(serviceId) : undefined;
  const today = useMemo(() => todayISO(), []);

  const nameError = touched && !name.trim() ? 'Please enter your first name' : undefined;
  const dateError = !touched ? undefined : !date ? 'Please pick the service date' : date > today ? 'The service date can’t be in the future' : undefined;

  const onBack = () => {
    if (step === 3) setServiceId(undefined);
    else if (step === 2) setCategoryId(undefined);
    else if ((window.history.state as { idx?: number } | null)?.idx) navigate(-1);
    else navigate('/', { replace: true });
  };

  const start = () => {
    setTouched(true);
    if (!name.trim() || !date || date > today || !service) return;
    const id = selfReportId();
    setProfile({ name: name.trim() });
    addBooking({
      id,
      kind: 'self',
      categoryId: service.categoryId,
      serviceId: service.id,
      customerName: name.trim(),
      proName: pro.trim() || undefined,
      serviceDate: date,
      status: 'in_progress',
      createdAt: Date.now(),
    });
    navigate(`/v/${id}/intro`);
  };

  return (
    <div className="pb-28">
      <TopBar title="Verify a service" onBack={onBack} />
      <div className="px-4 pt-4">
        <p className="text-[13px] font-medium text-muted">Step {step} of 3</p>
        <div className="mt-2 flex gap-1.5" aria-hidden>
          {[1, 2, 3].map((n) => (
            <span key={n} className={`h-1 flex-1 rounded-full transition-colors ${n <= step ? 'bg-brand' : 'bg-line'}`} />
          ))}
        </div>
      </div>

      {step === 1 && (
        <section className="px-4 pt-5">
          <h2 className="text-[24px] font-bold leading-tight">What service did you have?</h2>
          <p className="mt-1 text-[14px] text-muted">Pick the category first.</p>
          <ul className="mt-5 grid grid-cols-3 gap-x-2 gap-y-4">
            {categories.map((c) => (
              <li key={c.id}>
                <button type="button" onClick={() => setCategoryId(c.id)} className="tap flex w-full flex-col items-center gap-2 rounded-2xl p-1 text-center active:scale-95">
                  <IconTile category={c} size="lg" />
                  <span className="text-[13px] leading-tight">{c.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {step === 2 && category && (
        <section className="px-4 pt-5">
          <div className="flex items-center gap-3">
            <IconTile category={category} size="sm" />
            <h2 className="text-[22px] font-bold leading-tight">{category.name}</h2>
          </div>
          <p className="mt-2 text-[14px] text-muted">Which one exactly?</p>
          <ul className="mt-4 space-y-3">
            {servicesFor(category.id).map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => setServiceId(s.id)}
                  className="tap flex min-h-[64px] w-full items-center gap-3 rounded-card border border-line bg-white px-4 py-3 text-left hover:bg-[#FAFAFA] active:scale-[0.99]"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-[16px] font-semibold">{s.name}</span>
                    <span className="block text-[13px] text-muted">{s.description}</span>
                  </span>
                  <ChevronRight size={20} className="text-muted" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {step === 3 && service && category && (
        <section className="px-4 pt-5">
          <h2 className="text-[24px] font-bold leading-tight">A few quick details</h2>
          <Card className="mt-4 flex items-center gap-3 p-3">
            <IconTile category={category} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-semibold">{service.name}</p>
              <p className="text-[13px] text-muted">{category.name}</p>
            </div>
            <button type="button" onClick={() => setServiceId(undefined)} className="tap min-h-[44px] px-2 text-[14px] font-semibold text-brand">
              Change
            </button>
          </Card>

          <div className="mt-5 space-y-4">
            <Field label="Your first name" htmlFor="name" error={nameError}>
              <input id="name" className={inputCls} value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" placeholder="e.g. Asha" maxLength={40} />
            </Field>
            <Field label="Service date" htmlFor="date" error={dateError} hint={date ? formatLong(date) : undefined}>
              <div className="relative">
                <input id="date" type="date" className={`${inputCls} pr-10`} value={date} max={today} onChange={(e) => setDate(e.target.value)} />
                <CalendarDays size={18} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted" />
              </div>
            </Field>
            <Field label="Professional’s first name (optional)" htmlFor="pro" hint="Shown on your report only.">
              <input id="pro" className={inputCls} value={pro} onChange={(e) => setPro(e.target.value)} placeholder="e.g. Ravi" maxLength={40} />
            </Field>
          </div>
        </section>
      )}

      {step === 3 && (
        <StickyCTA>
          <Button block onClick={start}>
            Start walk-through
          </Button>
        </StickyCTA>
      )}
    </div>
  );
}
