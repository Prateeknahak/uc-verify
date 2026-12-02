import { useNavigate, useParams } from 'react-router-dom';
import { BellRing, ClipboardCheck, FlaskConical, Mail, ListChecks } from 'lucide-react';
import { useBooking, useStore } from '../store/useStore';
import { SCENARIOS, loadScenario } from '../lib/samples';
import { Button, Card, StickyCTA, TopBar } from '../components/ui';
import { ServiceHeader } from '../components/ServiceHeader';
import NotFound from '../components/NotFound';

const STEPS = [
  { icon: ListChecks, title: 'Check it', text: 'Tick each promised task, flag anything missed' },
  { icon: Mail, title: 'Email it', text: 'Get a clear report with your warranty end date' },
  { icon: BellRing, title: 'Remind it', text: 'A nudge only when the service is due again' },
];

/** S9: both paths meet here. */
export default function Intro() {
  const { id } = useParams();
  const booking = useBooking(id);
  const navigate = useNavigate();
  const startVerification = useStore((s) => s.startVerification);
  const skipVerification = useStore((s) => s.skipVerification);

  if (!booking) return <NotFound what="booking" />;
  const verified = booking.verification?.status === 'verified';

  const start = () => {
    startVerification(booking.id);
    navigate(`/v/${booking.id}/check`);
  };
  const skip = () => {
    skipVerification(booking.id);
    navigate(`/v/${booking.id}/reminder`);
  };
  const sample = (n: 1 | 2 | 3) => {
    const r = loadScenario(n, booking);
    navigate(r.to);
  };

  return (
    <div className="pb-36">
      <TopBar fallback="/" />
      <div className="px-4">
        <ServiceHeader booking={booking} />

        <div className="mt-6 flex flex-col items-center text-center">
          <span className="inline-flex h-20 w-20 items-center justify-center rounded-[28px] bg-brand-soft text-brand">
            <ClipboardCheck size={40} strokeWidth={1.8} />
          </span>
          <h1 className="mt-5 text-[26px] font-bold leading-tight">Your service is almost done!</h1>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">
            Take 2 minutes before the professional leaves. Check every promised task, so anything missed can be fixed on the spot.
          </p>
          <p className="mt-2 text-[12px] text-muted">Skipping goes straight to an optional reminder, then closes the service with no report.</p>
        </div>

        <ol className="mt-6 space-y-2">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="flex items-center gap-3 rounded-card bg-[#F8F8F8] px-4 py-3">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-brand">
                <Icon size={18} />
              </span>
              <span>
                <span className="block text-[15px] font-semibold">
                  {i + 1}. {title}
                </span>
                <span className="block text-[13px] text-muted">{text}</span>
              </span>
            </li>
          ))}
        </ol>

        <Card className="mt-6 p-4">
          <div className="flex items-center gap-2">
            <FlaskConical size={18} className="text-muted" />
            <p className="text-[15px] font-semibold">Try a sample</p>
          </div>
          <p className="mt-1 text-[13px] text-muted">Fills the answers for a test scenario so you can see the whole flow quickly.</p>
          <ul className="mt-3 space-y-2">
            {SCENARIOS.map((s) => (
              <li key={s.n}>
                <button
                  type="button"
                  onClick={() => sample(s.n)}
                  className="tap flex min-h-[52px] w-full items-center justify-between gap-3 rounded-xl border border-line px-3 py-2 text-left hover:bg-[#FAFAFA] active:scale-[0.99]"
                >
                  <span>
                    <span className="block text-[14px] font-semibold">
                      {s.n}. {s.title}
                    </span>
                    <span className="block text-[12px] text-muted">{s.text}</span>
                  </span>
                  <span className="text-[13px] font-semibold text-brand">Load</span>
                </button>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <StickyCTA className="flex-col !gap-1">
        {verified ? (
          <Button block onClick={() => navigate(`/v/${booking.id}/report`)}>
            You’ve verified this · View report
          </Button>
        ) : (
          <>
            <Button block onClick={start}>
              {booking.verification?.status === 'in_progress' && Object.keys(booking.verification.answers).length ? 'Continue verifying' : 'Verify service'}
            </Button>
            <button type="button" onClick={skip} className="tap min-h-[44px] w-full text-[14px] font-semibold text-muted underline-offset-2 hover:underline">
              Skip &amp; close
            </button>
          </>
        )}
      </StickyCTA>
    </div>
  );
}
