import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ClipboardCheck, Info, ShieldCheck } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Button, Field, StickyCTA, TopBar, cx, inputCls } from '../components/ui';

/**
 * Demo sign-up / log-in. Everything stays in this browser's localStorage: no SMS is sent,
 * and the phone number is never sent anywhere.
 */

export const DEMO_OTP = '1234';
const PHONE_RE = /^[6-9]\d{9}$/;

const historyIdx = () => (window.history.state as { idx?: number } | null)?.idx ?? 0;

/** "98XXXXXX21" */
export const maskPhone = (p: string) => (p.length === 10 ? `${p.slice(0, 2)}XXXXXX${p.slice(8)}` : 'XXXXXXXXXX');

/**
 * Leave the sign-up flow for Home. Steps back in history to where the flow started, so the phone's back
 * gesture from Home doesn't land on the sign-up or OTP screens. The route guard then turns that entry into Home.
 */
function useFinishAuth() {
  const navigate = useNavigate();
  return (startIdx: number | undefined) => {
    const delta = startIdx === undefined ? 0 : historyIdx() - startIdx;
    if (delta > 0) navigate(-delta);
    else navigate('/', { replace: true });
  };
}

export function Welcome() {
  const navigate = useNavigate();
  const setSignupDraft = useStore((s) => s.setSignupDraft);
  const continueAsGuest = useStore((s) => s.continueAsGuest);

  useEffect(() => {
    setSignupDraft({ startIdx: historyIdx() });
  }, [setSignupDraft]);

  return (
    <div className="flex min-h-[calc(100dvh-24px)] flex-col bg-gradient-to-b from-[#FDECEA] via-white to-white px-6 pb-8">
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <div className="relative" aria-hidden>
          <span className="inline-flex h-24 w-24 rotate-[-6deg] items-center justify-center rounded-[28px] bg-white text-brand shadow-[0_8px_24px_rgba(110,66,229,0.15)]">
            <ClipboardCheck size={48} strokeWidth={1.6} />
          </span>
          <span className="absolute -bottom-3 -right-4 inline-flex h-12 w-12 rotate-[8deg] items-center justify-center rounded-2xl bg-white text-[#15803D] shadow-md">
            <ShieldCheck size={26} />
          </span>
        </div>
        <h1 className="mt-10 text-[30px] font-bold leading-tight">Service Verify</h1>
        <p className="mt-2 max-w-[300px] text-[16px] leading-relaxed text-[#4A4A4A]">
          Check every promised task in 2 minutes, before the professional leaves.
        </p>
      </div>
      <div className="space-y-2">
        <Button block onClick={() => navigate('/signup')}>
          Get started
        </Button>
        <Button
          block
          variant="ghost"
          onClick={() => {
            continueAsGuest();
            navigate('/', { replace: true });
          }}
        >
          Continue as guest
        </Button>
      </div>
    </div>
  );
}

export function SignUp() {
  const navigate = useNavigate();
  const draft = useStore((s) => s.signupDraft);
  const setSignupDraft = useStore((s) => s.setSignupDraft);
  const continueAsGuest = useStore((s) => s.continueAsGuest);
  const finish = useFinishAuth();
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    // Remember where the flow started if we didn't come through the welcome screen.
    if (draft.startIdx === undefined || draft.startIdx > historyIdx()) setSignupDraft({ startIdx: historyIdx() });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const name = draft.name;
  const phone = draft.phone;
  const nameError = touched && !name.trim() ? 'Please enter your name' : '';
  const phoneError =
    (touched || phone.length === 10) && !PHONE_RE.test(phone)
      ? phone.length !== 10
        ? 'Enter a 10-digit mobile number'
        : 'Indian mobile numbers start with 6, 7, 8 or 9'
      : '';

  const back = () => (historyIdx() > 0 ? navigate(-1) : navigate('/welcome', { replace: true }));

  const getOtp = () => {
    setTouched(true);
    if (!name.trim() || !PHONE_RE.test(phone)) return;
    navigate('/otp');
  };

  return (
    <div className="pb-28">
      <TopBar onBack={back} />
      <div className="px-5 pt-2">
        <h1 className="text-[26px] font-bold leading-tight">Sign up or log in</h1>
        <p className="mt-1 text-[15px] text-muted">Enter your name and mobile number</p>

        <div className="mt-6 space-y-4">
          <Field label="Your name" htmlFor="su-name" error={nameError}>
            <input
              id="su-name"
              className={inputCls}
              value={name}
              onChange={(e) => setSignupDraft({ name: e.target.value })}
              autoComplete="name"
              placeholder="e.g. Prateek Sharma"
              maxLength={60}
            />
          </Field>
          <Field label="Mobile number" htmlFor="su-phone" error={phoneError}>
            <div className="flex gap-2">
              <span className="inline-flex min-h-[48px] shrink-0 items-center rounded-xl border border-line bg-[#F8F8F8] px-3 text-[16px] font-medium" aria-hidden>
                +91
              </span>
              <input
                id="su-phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                className={cx(inputCls, phoneError && 'border-[#DC2626]')}
                value={phone}
                onChange={(e) => setSignupDraft({ phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                placeholder="10-digit number"
                aria-invalid={!!phoneError}
              />
            </div>
          </Field>
        </div>

        <p className="mt-4 flex gap-2 rounded-xl bg-[#F8F8F8] px-3 py-2.5 text-[12px] leading-snug text-[#5C5C5C]">
          <Info size={14} className="mt-0.5 shrink-0" />
          Demo only. Your number is saved on this phone and never sent anywhere. No SMS is sent.
        </p>

        <button
          type="button"
          onClick={() => {
            continueAsGuest();
            finish(draft.startIdx);
          }}
          className="tap mt-6 min-h-[48px] w-full text-[15px] font-semibold text-brand"
        >
          Continue as guest
        </button>
      </div>

      <StickyCTA>
        <Button block onClick={getOtp} disabled={!name.trim() || phone.length !== 10}>
          Get OTP
        </Button>
      </StickyCTA>
    </div>
  );
}

export function Otp() {
  const navigate = useNavigate();
  const draft = useStore((s) => s.signupDraft);
  const login = useStore((s) => s.login);
  const finish = useFinishAuth();
  const [digits, setDigits] = useState(['', '', '', '']);
  const [error, setError] = useState('');
  const [resent, setResent] = useState(0);
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    refs.current[0]?.focus();
  }, []);

  if (!PHONE_RE.test(draft.phone) || !draft.name.trim()) return <Navigate to="/signup" replace />;

  const back = () => (historyIdx() > 0 ? navigate(-1) : navigate('/signup', { replace: true }));

  const verify = (code: string) => {
    if (code.length < 4) return;
    if (code !== DEMO_OTP) {
      setError('That code isn’t right. For this demo, enter 1234.');
      return;
    }
    const startIdx = draft.startIdx;
    login(draft.name, draft.phone);
    finish(startIdx);
  };

  const setAt = (i: number, value: string) => {
    const incoming = value.replace(/\D/g, '');
    const next = [...digits];
    if (incoming.length > 1) {
      // Pasted or autofilled code: spread it across the boxes.
      for (let k = 0; k < 4 - i; k++) next[i + k] = incoming[k] ?? next[i + k];
    } else {
      next[i] = incoming;
    }
    setDigits(next);
    setError('');
    const filled = next.findIndex((d) => !d);
    if (incoming && filled !== -1) refs.current[filled]?.focus();
    if (filled === -1) {
      refs.current[3]?.blur();
      verify(next.join(''));
    }
  };

  const onKeyDown = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) {
      e.preventDefault();
      const next = [...digits];
      next[i - 1] = '';
      setDigits(next);
      refs.current[i - 1]?.focus();
    }
  };

  const code = digits.join('');

  return (
    <div className="pb-28">
      <TopBar onBack={back} />
      <div className="px-5 pt-2">
        <h1 className="text-[26px] font-bold leading-tight">Enter the 4-digit code</h1>
        <p className="mt-1 text-[15px] text-muted">
          For +91 {draft.phone.slice(0, 5)} {draft.phone.slice(5)}{' '}
          <button type="button" onClick={back} className="tap inline-flex min-h-[44px] items-center font-semibold text-brand">
            Change
          </button>
        </p>

        <div key={resent} className="mt-4 flex animate-fadeIn gap-2 rounded-xl bg-brand-soft px-3 py-3 text-[14px] font-medium text-brand" role="status">
          <Info size={18} className="mt-0.5 shrink-0" />
          <span>Demo: no SMS is sent. Enter 1234.</span>
        </div>

        <div className="mt-6 flex justify-center gap-3" role="group" aria-label="One-time code">
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => {
                refs.current[i] = el;
              }}
              value={d}
              onChange={(e) => setAt(i, e.target.value)}
              onKeyDown={(e) => onKeyDown(i, e)}
              onFocus={(e) => e.target.select()}
              inputMode="numeric"
              autoComplete={i === 0 ? 'one-time-code' : 'off'}
              maxLength={i === 0 ? 4 : 1}
              aria-label={`Digit ${i + 1}`}
              aria-invalid={!!error}
              className={cx(
                'h-[60px] w-[56px] rounded-xl border text-center text-[24px] font-bold outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/15',
                error ? 'border-[#DC2626] bg-[#FDEEEE]' : 'border-line bg-white',
              )}
            />
          ))}
        </div>
        <p className="mt-3 min-h-[20px] text-center text-[13px] text-[#B91C1C]" aria-live="assertive">
          {error}
        </p>

        <div className="mt-2 text-center">
          <button type="button" onClick={() => setResent((n) => n + 1)} className="tap min-h-[44px] px-3 text-[14px] font-semibold text-brand">
            Resend OTP
          </button>
          {resent > 0 && <p className="text-[12px] text-muted">Demo: no SMS is sent. Enter 1234.</p>}
        </div>
      </div>

      <StickyCTA>
        <Button block disabled={code.length < 4} onClick={() => verify(code)}>
          Verify &amp; continue
        </Button>
      </StickyCTA>
    </div>
  );
}
