import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, ChevronDown, Lightbulb, Search, XCircle, Check } from 'lucide-react';
import { getChecklist } from '../data/catalog';
import { leaveQuestions, type ChecklistItem } from '../data/checklists';
import { useBooking, useStore } from '../store/useStore';
import type { ItemAnswer, ItemValue, LeaveValue } from '../store/types';
import { Button, StickyCTA, Toggle, TopBar, cx } from '../components/ui';
import { ServiceHeader } from '../components/ServiceHeader';
import NotFound from '../components/NotFound';

type SectionKey = 'tasks' | 'quality' | 'leave';

const ITEM_OPTIONS: { value: ItemValue; label: string; icon: typeof CheckCircle2; on: string; iconOn: string }[] = [
  { value: 'done', label: 'Done properly', icon: CheckCircle2, on: 'border-[#15803D] bg-[#ECF8F0] text-[#166534]', iconOn: 'text-[#15803D]' },
  { value: 'fix', label: 'Needs a fix', icon: AlertTriangle, on: 'border-[#CA8A04] bg-[#FEF8E7] text-[#854D0E]', iconOn: 'text-[#CA8A04]' },
  { value: 'notdone', label: 'Not done', icon: XCircle, on: 'border-[#DC2626] bg-[#FDEEEE] text-[#991B1B]', iconOn: 'text-[#DC2626]' },
];

const LEAVE_OPTIONS: { value: LeaveValue; label: string; on: string }[] = [
  { value: 'yes', label: 'Yes', on: 'border-[#15803D] bg-[#ECF8F0] text-[#166534]' },
  { value: 'partly', label: 'Partly', on: 'border-[#CA8A04] bg-[#FEF8E7] text-[#854D0E]' },
  { value: 'no', label: 'No', on: 'border-[#DC2626] bg-[#FDEEEE] text-[#991B1B]' },
];

function ItemRow({ item, answer, onChange }: { item: ChecklistItem; answer?: ItemAnswer; onChange: (p: Partial<ItemAnswer>) => void }) {
  const flagged = answer?.value === 'fix' || answer?.value === 'notdone';
  return (
    <div className="py-4">
      <p className="text-[16px] font-semibold leading-snug">{item.label}</p>
      <p className="mt-1 flex gap-1.5 text-[13px] leading-snug text-muted">
        <Search size={14} className="mt-[2px] shrink-0" aria-hidden />
        <span>
          <span className="font-medium text-[#5C5C5C]">How to check:</span> {item.howToCheck}
        </span>
      </p>
      <div role="radiogroup" aria-label={item.label} className="mt-3 grid grid-cols-3 gap-2">
        {ITEM_OPTIONS.map((o) => {
          const selected = answer?.value === o.value;
          const Icon = o.icon;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange({ value: o.value })}
              className={cx(
                'tap flex min-h-[60px] flex-col items-center justify-center gap-1 rounded-xl border px-1 py-2 text-[12.5px] font-semibold leading-tight transition-colors duration-150 active:scale-[0.97]',
                selected ? o.on : 'border-line bg-white text-[#4A4A4A] hover:bg-[#FAFAFA]',
              )}
            >
              <Icon size={20} className={selected ? o.iconOn : 'text-[#A3A3A3]'} strokeWidth={2} />
              {o.label}
            </button>
          );
        })}
      </div>

      {flagged && (
        <div className="mt-3 animate-fadeIn rounded-xl bg-[#FAFAFA] p-3">
          <p className="flex gap-1.5 text-[13px] font-semibold text-brand">
            <Lightbulb size={16} className="shrink-0" aria-hidden /> Ask the professional to fix this before they leave.
          </p>
          <label htmlFor={`c-${item.id}`} className="sr-only">
            Comment for {item.label}
          </label>
          <textarea
            id={`c-${item.id}`}
            rows={2}
            maxLength={200}
            value={answer?.comment ?? ''}
            onChange={(e) => onChange({ comment: e.target.value })}
            placeholder="What’s wrong? (optional)"
            className="mt-2 w-full resize-none rounded-xl border border-line bg-white px-3 py-2.5 text-[16px] outline-none placeholder:text-[#A3A3A3] focus:border-brand focus:ring-2 focus:ring-brand/15"
          />
          <div className="mt-1">
            <Toggle checked={!!answer?.fixedOnSpot} onChange={(v) => onChange({ fixedOnSpot: v })} label="Fixed on the spot?" />
          </div>
        </div>
      )}
    </div>
  );
}

function SectionCard({
  id,
  title,
  done,
  total,
  open,
  onToggle,
  children,
}: {
  id: SectionKey;
  title: string;
  done: number;
  total: number;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  const complete = done === total;
  return (
    <section id={`sec-${id}`} className="scroll-mt-20 rounded-card border border-line bg-white">
      <button type="button" onClick={onToggle} aria-expanded={open} className="tap flex min-h-[60px] w-full items-center gap-3 px-4 text-left">
        <span
          className={cx(
            'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[13px] font-bold transition-colors',
            complete ? 'bg-[#15803D] text-white' : 'bg-[#F0F0F0] text-ink',
          )}
        >
          {complete ? <Check size={16} strokeWidth={3} /> : title[0]}
        </span>
        <span className="flex-1 text-[16px] font-bold">{title}</span>
        <span className={cx('text-[13px] font-semibold', complete ? 'text-[#15803D]' : 'text-muted')}>
          {done}/{total}
        </span>
        <ChevronDown size={20} className={cx('text-muted transition-transform duration-200', open && 'rotate-180')} />
      </button>
      {open && <div className="animate-fadeIn divide-y divide-line border-t border-line px-4">{children}</div>}
    </section>
  );
}

export function checklistProgress(serviceId: string, answers: Record<string, ItemAnswer>, leave: Record<string, LeaveValue>) {
  const items = getChecklist(serviceId);
  const answered = items.filter((i) => answers[i.id]?.value).length + leaveQuestions.filter((q) => leave[q.id]).length;
  const total = items.length + leaveQuestions.length;
  return { answered, total, allDone: answered === total };
}

/**
 * The checklist UI (progress bar + sections A, B, C). Used by the first check (writes straight to the store)
 * and by the edit screen (writes to a local copy until Save).
 */
export function ChecklistForm({
  serviceId,
  answers,
  leave,
  onAnswer,
  onLeave,
  header,
}: {
  serviceId: string;
  answers: Record<string, ItemAnswer>;
  leave: Record<string, LeaveValue>;
  onAnswer: (itemId: string, p: Partial<ItemAnswer>) => void;
  onLeave: (qId: string, v: LeaveValue) => void;
  header?: React.ReactNode;
}) {
  const items = useMemo(() => getChecklist(serviceId), [serviceId]);

  const groups = {
    tasks: items.filter((i) => i.section === 'tasks'),
    quality: items.filter((i) => i.section === 'quality'),
  };
  const doneCount = {
    tasks: groups.tasks.filter((i) => answers[i.id]?.value).length,
    quality: groups.quality.filter((i) => answers[i.id]?.value).length,
    leave: leaveQuestions.filter((q) => leave[q.id]).length,
  };
  const totals = { tasks: groups.tasks.length, quality: groups.quality.length, leave: leaveQuestions.length };
  const complete = {
    tasks: doneCount.tasks === totals.tasks,
    quality: doneCount.quality === totals.quality,
    leave: doneCount.leave === totals.leave,
  };
  const total = totals.tasks + totals.quality + totals.leave;
  const answered = doneCount.tasks + doneCount.quality + doneCount.leave;
  const allDone = answered === total;

  const order: SectionKey[] = ['tasks', 'quality', 'leave'];
  const firstOpen = order.find((k) => !complete[k]) ?? 'tasks';
  // Pre-filled (sample or edited) checklists start fully expanded so they can be reviewed.
  const [open, setOpen] = useState<Record<SectionKey, boolean>>(() =>
    allDone ? { tasks: true, quality: true, leave: true } : { tasks: firstOpen === 'tasks', quality: firstOpen === 'quality', leave: firstOpen === 'leave' },
  );

  // Collapse a section once it is finished (only when the finishing tap was a clean answer,
  // so a comment box the customer is about to type in never disappears), then open the next one.
  const prevComplete = useRef(complete);
  const lastAnswerClean = useRef(true);
  useEffect(() => {
    const prev = prevComplete.current;
    for (let i = 0; i < order.length; i++) {
      const k = order[i];
      if (!prev[k] && complete[k]) {
        const next = order.slice(i + 1).find((x) => !complete[x]);
        const timer = setTimeout(() => {
          setOpen((o) => ({ ...o, ...(lastAnswerClean.current ? { [k]: false } : {}), ...(next ? { [next]: true } : {}) }));
          if (next) setTimeout(() => document.getElementById(`sec-${next}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
        }, 350);
        prevComplete.current = complete;
        return () => clearTimeout(timer);
      }
    }
    prevComplete.current = complete;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [complete.tasks, complete.quality, complete.leave]);

  const onItem = (itemId: string, p: Partial<ItemAnswer>) => {
    if (p.value) lastAnswerClean.current = p.value === 'done';
    onAnswer(itemId, p);
  };

  const sections: { key: SectionKey; title: string }[] = [
    { key: 'tasks', title: 'A. Tasks done' },
    { key: 'quality', title: 'B. Quality check' },
    { key: 'leave', title: 'C. Professional' },
  ];

  return (
    <>
      <div className="sticky top-14 z-10 border-b border-line bg-white px-4 py-3">
        <div className="flex items-center justify-between text-[13px]">
          <span className="font-semibold" aria-live="polite">
            {answered} of {total} checked
          </span>
          <span className="text-muted">{allDone ? 'All answered' : `${total - answered} left`}</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#EFEFEF]" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={answered}>
          <div className="h-full rounded-full bg-brand transition-[width] duration-200" style={{ width: `${(answered / total) * 100}%` }} />
        </div>
      </div>

      <div className="space-y-3 px-4 pt-4">
        {header}
        {sections.map(({ key, title }) => (
          <SectionCard key={key} id={key} title={title} done={doneCount[key]} total={totals[key]} open={open[key]} onToggle={() => setOpen((o) => ({ ...o, [key]: !o[key] }))}>
            {key !== 'leave'
              ? groups[key].map((item) => <ItemRow key={item.id} item={item} answer={answers[item.id]} onChange={(p) => onItem(item.id, p)} />)
              : leaveQuestions.map((q) => (
                  <div key={q.id} className="py-4">
                    <p className="text-[16px] font-semibold">{q.label}</p>
                    <p className="mt-1 text-[13px] text-muted">{q.hint}</p>
                    <div role="radiogroup" aria-label={q.label} className="mt-3 grid grid-cols-3 gap-2">
                      {LEAVE_OPTIONS.map((o) => {
                        const selected = leave[q.id] === o.value;
                        return (
                          <button
                            key={o.value}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            onClick={() => {
                              lastAnswerClean.current = true;
                              onLeave(q.id, o.value);
                            }}
                            className={cx(
                              'tap min-h-[48px] rounded-xl border text-[14px] font-semibold transition-colors duration-150 active:scale-[0.97]',
                              selected ? o.on : 'border-line bg-white text-[#4A4A4A] hover:bg-[#FAFAFA]',
                            )}
                          >
                            {o.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
          </SectionCard>
        ))}
      </div>
    </>
  );
}

/** S10: the core screen. */
export default function Checklist() {
  const { id } = useParams();
  const booking = useBooking(id);
  const navigate = useNavigate();
  const setAnswer = useStore((s) => s.setAnswer);
  const setLeave = useStore((s) => s.setLeave);
  const startVerification = useStore((s) => s.startVerification);

  useEffect(() => {
    if (booking && !booking.verification) startVerification(booking.id);
  }, [booking, startVerification]);

  if (!booking) return <NotFound what="booking" />;
  const answers = booking.verification?.answers ?? {};
  const leave = booking.verification?.leave ?? {};
  const { answered, total, allDone } = checklistProgress(booking.serviceId, answers, leave);

  return (
    <div className="pb-28">
      <TopBar title="2-minute check" fallback={`/v/${booking.id}/intro`} />
      <ChecklistForm
        serviceId={booking.serviceId}
        answers={answers}
        leave={leave}
        onAnswer={(itemId, p) => setAnswer(booking.id, itemId, p)}
        onLeave={(qId, v) => setLeave(booking.id, qId, v)}
        header={<ServiceHeader booking={booking} />}
      />

      <StickyCTA>
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-bold">
            {answered}/{total}
          </p>
          <p className="truncate text-[12px] text-muted">{allDone ? 'Ready to rate' : 'Answer every item to continue'}</p>
        </div>
        <Button className="min-w-[150px]" disabled={!allDone} onClick={() => navigate(`/v/${booking.id}/rate`)}>
          Continue
        </Button>
      </StickyCTA>
    </div>
  );
}
