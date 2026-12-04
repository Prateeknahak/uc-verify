import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronRight, ClipboardCheck, Search, ShieldCheck, Star, UserRound, X, CalendarCheck } from 'lucide-react';
import { categories, getCategory, getService, services } from '../data/catalog';
import { useStore } from '../store/useStore';
import { formatMedium } from '../lib/dates';
import { routeForBooking, statusLabel } from '../lib/bookingRoute';
import { IconTile, cx } from '../components/ui';

export default function Home() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const bookings = useStore((s) => s.bookings);
  const order = useStore((s) => s.bookingOrder);
  const session = useStore((s) => s.session);
  const greeting = session?.kind === 'user' ? `Hi, ${session.name.split(/\s+/)[0]}` : 'Home';

  const list = order.map((id) => bookings[id]).filter(Boolean);
  const active = list.find((b) => b.kind === 'demo' && !b.closedAt);
  const recent = list.filter((b) => b.verification?.status === 'verified').slice(0, 3);

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return [];
    return services.filter((s) => {
      const c = getCategory(s.categoryId)!;
      return `${s.name} ${s.description} ${c.name}`.toLowerCase().includes(term);
    });
  }, [q]);

  return (
    <div className={cx(active && 'pb-20')}>
      {/* Coral header */}
      <header className="bg-gradient-to-b from-[#E8695C] to-[#EE8A72] px-4 pb-5 pt-5 text-white">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-[28px] font-bold leading-tight">{greeting}</p>
            <p className="mt-0.5 flex items-center gap-1 truncate text-[14px] text-white/90">
              HSR Layout, Bengaluru (sample) <ChevronDown size={16} aria-hidden />
            </p>
          </div>
          <Link
            to="/account"
            aria-label="Account"
            className="tap inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-[#3B4FC4] shadow-sm"
          >
            <UserRound size={24} />
          </Link>
        </div>
        <label className="relative mt-4 block">
          <span className="sr-only">Search for a service</span>
          <Search size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search for a service"
            className="h-[52px] w-full rounded-full border border-white/60 bg-white pl-12 pr-12 text-[16px] text-ink outline-none placeholder:text-[#8A8A8A] focus:ring-2 focus:ring-white/70"
          />
          {q && (
            <button type="button" onClick={() => setQ('')} aria-label="Clear search" className="tap absolute right-2 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-muted">
              <X size={18} />
            </button>
          )}
        </label>
      </header>

      {q.trim() ? (
        <section className="px-4 pt-4" aria-live="polite">
          <p className="text-[13px] text-muted">
            {results.length} result{results.length === 1 ? '' : 's'} for “{q.trim()}”
          </p>
          {results.length === 0 ? (
            <p className="py-12 text-center text-[15px] text-muted">No services match. Try “AC”, “leak” or “cleaning”.</p>
          ) : (
            <ul className="mt-2 divide-y divide-line">
              {results.map((s) => {
                const c = getCategory(s.categoryId)!;
                return (
                  <li key={s.id}>
                    <button type="button" onClick={() => navigate(`/s/${s.id}`)} className="tap flex min-h-[64px] w-full items-center gap-3 py-3 text-left">
                      <IconTile category={c} size="sm" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] font-semibold">{s.name}</span>
                        <span className="block truncate text-[13px] text-muted">{c.name}</span>
                      </span>
                      <ChevronRight size={18} className="text-muted" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      ) : (
        <>
          {/* Illustrated banner (no photos) */}
          <div className="relative overflow-hidden bg-gradient-to-br from-[#FDECEA] via-[#FFF4EF] to-[#F1ECFD] px-5 py-5">
            <div className="max-w-[62%]">
              <p className="text-[20px] font-bold leading-tight text-ink">Every job, checked before they leave</p>
              <p className="mt-1 text-[13px] text-[#5C5C5C]">Book, verify in 2 minutes, get a report and a reminder.</p>
            </div>
            <div className="absolute right-4 top-1/2 flex -translate-y-1/2 flex-col items-center gap-2" aria-hidden>
              <span className="inline-flex h-16 w-16 rotate-[-6deg] items-center justify-center rounded-2xl bg-white text-brand shadow-sm">
                <ClipboardCheck size={34} strokeWidth={1.6} />
              </span>
              <span className="inline-flex h-10 w-10 translate-x-5 -translate-y-3 rotate-[8deg] items-center justify-center rounded-xl bg-white text-[#15803D] shadow-sm">
                <ShieldCheck size={22} />
              </span>
            </div>
          </div>

          {/* Category grid: the main entry into the booking journey */}
          <section className="px-4 pt-5" aria-labelledby="cat-title">
            <h2 id="cat-title" className="sr-only">
              Book a service
            </h2>
            <ul className="grid grid-cols-4 gap-x-2 gap-y-4">
              {categories.map((c) => (
                <li key={c.id}>
                  <Link to={`/c/${c.id}`} className="tap flex flex-col items-center gap-2 text-center active:scale-95">
                    <span className="flex aspect-square w-full items-center justify-center rounded-2xl" style={{ background: c.tile.bg, color: c.tile.fg }}>
                      <c.icon size={30} strokeWidth={1.7} aria-hidden />
                    </span>
                    <span className="text-[12.5px] leading-[1.2] text-ink">{c.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* Secondary: verify a service you already had */}
          <section className="px-4 pt-6">
            <Link to="/verify" className="tap flex min-h-[64px] items-center gap-3 rounded-card border border-line bg-white px-4 py-3 hover:bg-[#FAFAFA]">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <ClipboardCheck size={20} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold">Just had a service? Verify it</span>
                <span className="block text-[13px] text-muted">Check it in 2 minutes, get a report</span>
              </span>
              <ChevronRight size={18} className="text-muted" />
            </Link>
          </section>

          {recent.length > 0 && (
            <section className="px-4 pt-6">
              <h2 className="text-[18px] font-bold">Recently verified</h2>
              <ul className="mt-3 space-y-2">
                {recent.map((b) => {
                  const c = getCategory(b.categoryId)!;
                  return (
                    <li key={b.id}>
                      <Link to={`/v/${b.id}/report`} className="tap flex min-h-[60px] items-center gap-3 rounded-card border border-line px-3 py-2.5 hover:bg-[#FAFAFA]">
                        <IconTile category={c} size="sm" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[15px] font-semibold">{getService(b.serviceId)?.name}</span>
                          <span className="block text-[13px] text-muted">
                            {formatMedium(b.serviceDate)}
                            {b.verification?.ratings?.overall ? (
                              <>
                                {' · '}
                                <Star size={12} className="inline fill-[#F5B400] text-[#F5B400]" /> {b.verification.ratings.overall}
                              </>
                            ) : null}
                          </span>
                        </span>
                        <span className="text-[13px] font-semibold text-brand">Report</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
          <div className="h-6" />
        </>
      )}

      {/* Floating bar for an active demo booking, like the cart bar in the app */}
      {active && !q && (
        <div className="fixed inset-x-0 bottom-[calc(84px+env(safe-area-inset-bottom))] z-30 mx-auto max-w-[430px] px-4">
          <div className="flex items-center gap-3 rounded-full border border-line bg-white py-2 pl-4 pr-2 shadow-[0_6px_24px_rgba(0,0,0,0.10)]">
            <CalendarCheck size={22} className="shrink-0 text-ink" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] font-semibold">{getService(active.serviceId)?.name}</p>
              <p className="truncate text-[12px] text-muted">
                {active.id} · {statusLabel(active)}
              </p>
            </div>
            <button type="button" onClick={() => navigate(routeForBooking(active))} className="tap min-h-[44px] rounded-full bg-brand px-5 text-[15px] font-semibold text-white">
              View
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
