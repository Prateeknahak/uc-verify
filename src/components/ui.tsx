import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Info, Star, X } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import type { Category } from '../data/catalog';

export const cx = (...xs: (string | false | null | undefined)[]) => xs.filter(Boolean).join(' ');

/** Go back in history when possible, otherwise to a sensible fallback route. */
export function useBack(fallback = '/') {
  const navigate = useNavigate();
  return () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (idx > 0) navigate(-1);
    else navigate(fallback, { replace: true });
  };
}

export function BackButton({ fallback = '/', light = false, onClick }: { fallback?: string; light?: boolean; onClick?: () => void }) {
  const back = useBack(fallback);
  return (
    <button
      type="button"
      onClick={onClick ?? back}
      aria-label="Go back"
      className={cx(
        'tap -ml-2 inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors',
        light ? 'text-white hover:bg-white/15' : 'text-ink hover:bg-black/5',
      )}
    >
      <ArrowLeft size={24} strokeWidth={2} />
    </button>
  );
}

export function TopBar({ title, fallback = '/', right, onBack }: { title?: string; fallback?: string; right?: ReactNode; onBack?: () => void }) {
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-line/70 bg-white/95 px-4 backdrop-blur">
      <BackButton fallback={fallback} onClick={onBack} />
      {title && <h1 className="min-w-0 flex-1 truncate text-[17px] font-semibold">{title}</h1>}
      {!title && <div className="flex-1" />}
      {right}
    </header>
  );
}

export function DemoTag({ className }: { className?: string }) {
  return (
    <span className={cx('inline-flex items-center gap-1 rounded-md bg-[#F0F0F0] px-2 py-1 text-[11px] font-medium text-muted', className)}>
      <Info size={12} aria-hidden /> Demo booking: no real service is booked
    </span>
  );
}

type Variant = 'primary' | 'secondary' | 'ghost' | 'outline';

export function Button({
  variant = 'primary',
  block,
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; block?: boolean }) {
  return (
    <button
      type="button"
      {...rest}
      className={cx(
        'tap inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-5 text-[15px] font-semibold transition-[background-color,transform,opacity] duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:active:scale-100',
        variant === 'primary' && 'bg-brand text-white hover:bg-brand-dark disabled:bg-[#EBEBEB] disabled:text-[#A3A3A3]',
        variant === 'secondary' && 'bg-brand-soft text-brand hover:bg-[#E6DEFB] disabled:opacity-50',
        variant === 'outline' && 'border border-line bg-white text-ink hover:bg-[#FAFAFA] disabled:opacity-50',
        variant === 'ghost' && 'text-brand hover:bg-brand-soft disabled:opacity-50',
        block && 'w-full',
        className,
      )}
    >
      {children}
    </button>
  );
}

/** Sticky bottom bar for action screens. Pages using it need ~pb-28 on their content. */
export function StickyCTA({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className="fixed inset-x-0 bottom-[calc(22px+env(safe-area-inset-bottom))] z-30 mx-auto max-w-[430px] border-t border-line bg-white px-4 py-3 shadow-[0_-4px_16px_rgba(0,0,0,0.04)]">
      <div className={cx('flex items-center gap-3', className)}>{children}</div>
    </div>
  );
}

export function Card({ children, className, as: As = 'div' }: { children: ReactNode; className?: string; as?: 'div' | 'section' | 'li' }) {
  return <As className={cx('rounded-card border border-line bg-white', className)}>{children}</As>;
}

export function IconTile({ category, size = 'md' }: { category: Category; size?: 'sm' | 'md' | 'lg' }) {
  const Icon = category.icon;
  const dims = size === 'sm' ? 'h-11 w-11 rounded-xl' : size === 'lg' ? 'h-16 w-16 rounded-2xl' : 'h-14 w-14 rounded-2xl';
  const px = size === 'sm' ? 22 : size === 'lg' ? 32 : 28;
  return (
    <span className={cx('inline-flex shrink-0 items-center justify-center', dims)} style={{ background: category.tile.bg, color: category.tile.fg }} aria-hidden>
      <Icon size={px} strokeWidth={1.8} />
    </span>
  );
}

export function Chip({
  selected,
  onClick,
  children,
  className,
  disabled,
  ariaLabel,
}: {
  selected?: boolean;
  onClick?: () => void;
  children: ReactNode;
  className?: string;
  disabled?: boolean;
  ariaLabel?: string;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={selected}
      aria-label={ariaLabel}
      onClick={onClick}
      className={cx(
        'tap inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 text-[14px] font-medium transition-colors duration-150',
        selected ? 'border-brand bg-brand-soft text-brand' : 'border-line bg-white text-ink hover:bg-[#FAFAFA]',
        disabled && 'opacity-40',
        className,
      )}
    >
      {children}
    </button>
  );
}

export function Stars({ value, onChange, size = 32, label }: { value: number; onChange?: (n: number) => void; size?: number; label: string }) {
  return (
    <div role={onChange ? 'radiogroup' : undefined} aria-label={label} className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((n) => {
        const on = n <= value;
        const star = <Star size={size} className={on ? 'fill-[#F5B400] text-[#F5B400]' : 'text-[#D4D4D4]'} strokeWidth={1.6} />;
        return onChange ? (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} star${n > 1 ? 's' : ''}`}
            onClick={() => onChange(n)}
            className="tap inline-flex h-11 w-11 items-center justify-center rounded-full transition-transform active:scale-90"
          >
            {star}
          </button>
        ) : (
          <span key={n}>{star}</span>
        );
      })}
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="tap flex min-h-[44px] cursor-pointer items-center justify-between gap-3">
      <span className="text-[14px] font-medium">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cx('relative h-7 w-12 shrink-0 rounded-full transition-colors duration-150', checked ? 'bg-brand' : 'bg-[#D4D4D4]')}
      >
        <span className={cx('absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform duration-150', checked ? 'translate-x-[22px]' : 'translate-x-0.5')} />
      </button>
    </label>
  );
}

/** Numbered vertical timeline (1, 2, 3 in circles joined by a thin line). */
export function Timeline({ steps }: { steps: { title: string; text?: string }[] }) {
  return (
    <ol className="relative">
      {steps.map((s, i) => (
        <li key={i} className="relative flex gap-4 pb-6 last:pb-0">
          {i < steps.length - 1 && <span className="absolute left-[15px] top-9 bottom-0 w-px bg-line" aria-hidden />}
          <span className="relative z-10 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-[14px] font-semibold text-white">
            {i + 1}
          </span>
          <div className="pt-1">
            <p className="text-[16px] font-semibold leading-snug">{s.title}</p>
            {s.text && <p className="mt-1 text-[14px] leading-relaxed text-muted">{s.text}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Bottom-sheet style page with a round white close (X) button above the sheet. */
export function SheetPage({ title, onClose, children, peek }: { title?: string; onClose: () => void; children: ReactNode; peek?: ReactNode }) {
  return (
    <div className="min-h-dvh bg-[#2B2B2B]">
      <div className="relative flex h-[76px] items-start gap-1 pl-2 pr-20 pt-3">
        <BackButton light onClick={onClose} />
        <div className="min-w-0 flex-1 truncate pt-2.5 text-[15px] text-white/70">{peek}</div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="tap absolute right-4 top-3 z-20 inline-flex h-12 w-12 items-center justify-center rounded-full bg-white text-ink shadow-md active:scale-95"
        >
          <X size={24} />
        </button>
      </div>
      <div className="animate-sheetUp min-h-[calc(100dvh-76px)] rounded-t-[24px] bg-white">
        {title && (
          <div className="border-b border-line px-5 pb-4 pt-6">
            <h1 className="text-[24px] font-bold leading-tight">{title}</h1>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

export function SectionTitle({ children, className }: { children: ReactNode; className?: string }) {
  return <h2 className={cx('text-[18px] font-bold', className)}>{children}</h2>;
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cx('animate-shimmer rounded-md bg-[#EFEFEF]', className)}
      style={{ backgroundImage: 'linear-gradient(90deg, #EFEFEF 0px, #F7F7F7 80px, #EFEFEF 160px)', backgroundSize: '400px 100%' }}
    />
  );
}

export function EmptyState({ icon, title, text, action }: { icon: ReactNode; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-8 py-16 text-center">
      <span className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-soft text-brand">{icon}</span>
      <p className="text-[17px] font-semibold">{title}</p>
      <p className="mt-1 text-[14px] text-muted">{text}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function Field({
  label,
  error,
  hint,
  children,
  htmlFor,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
  htmlFor: string;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-[14px] font-medium">
        {label}
      </label>
      {children}
      {error ? <p className="mt-1 text-[13px] text-[#B91C1C]">{error}</p> : hint ? <p className="mt-1 text-[13px] text-muted">{hint}</p> : null}
    </div>
  );
}

export const inputCls =
  'w-full min-h-[48px] rounded-xl border border-line bg-white px-3.5 text-[16px] text-ink placeholder:text-[#A3A3A3] outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/15';
