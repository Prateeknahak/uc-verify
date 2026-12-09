import { useState } from 'react';
import { AlertCircle, CheckCircle2, Info, Loader2, Mail, RotateCcw } from 'lucide-react';
import type { EmailStatus } from '../store/types';
import { isValidEmail } from '../lib/email';
import { sendEmail } from '../lib/sendEmail';
import { Button, cx, inputCls } from './ui';

/**
 * Email field + send button + honest status.
 * The email goes only to the address typed here. Nothing is sent to Urban Company or the professional.
 */
export function EmailBox({
  idPrefix,
  initialEmail,
  status,
  buttonLabel,
  build,
  onResult,
  disabled,
  note,
}: {
  idPrefix: string;
  initialEmail: string;
  status?: EmailStatus;
  buttonLabel: string;
  build: () => { subject: string; html: string };
  onResult: (s: EmailStatus) => void;
  disabled?: boolean;
  /** Small grey line under the email field. */
  note?: string;
}) {
  const [email, setEmail] = useState(initialEmail);
  const [touched, setTouched] = useState(false);
  const [sending, setSending] = useState(false);
  const valid = isValidEmail(email);
  const error = touched && !valid ? (email.trim() ? 'Please enter a valid email address' : 'Please enter your email address') : undefined;

  const send = async () => {
    setTouched(true);
    if (!valid || sending || disabled) return;
    setSending(true);
    const to = email.trim();
    const { subject, html } = build();
    const r = await sendEmail(to, subject, html);
    setSending(false);
    const at = Date.now();
    onResult(r.kind === 'error' ? { kind: 'error', to, at, message: r.message } : { kind: r.kind, to, at });
  };

  return (
    <div>
      <label htmlFor={`${idPrefix}-email`} className="mb-1.5 block text-[14px] font-medium">
        Your email
      </label>
      <input
        id={`${idPrefix}-email`}
        type="email"
        inputMode="email"
        autoComplete="email"
        className={cx(inputCls, error && 'border-[#DC2626]')}
        placeholder="you@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        onBlur={() => email && setTouched(true)}
        aria-invalid={!!error}
      />
      {error && <p className="mt-1 text-[13px] text-[#B91C1C]">{error}</p>}
      {note && <p className="mt-1.5 text-[12px] leading-snug text-muted">{note}</p>}

      <Button block variant="secondary" className="mt-3" onClick={send} disabled={sending || disabled}>
        {sending ? <Loader2 size={18} className="animate-spin" /> : <Mail size={18} />}
        {sending ? 'Sending…' : buttonLabel}
      </Button>

      <div aria-live="polite">
        {status && !sending && (
          <div
            className={cx(
              'mt-3 flex items-start gap-2 rounded-xl px-3 py-2.5 text-[14px] animate-fadeIn',
              status.kind === 'sent' && 'bg-[#ECF8F0] text-[#166534]',
              status.kind === 'demo' && 'bg-[#F0F0F0] text-[#404040]',
              status.kind === 'error' && 'bg-[#FDEEEE] text-[#991B1B]',
            )}
          >
            {status.kind === 'sent' && <CheckCircle2 size={18} className="mt-0.5 shrink-0" />}
            {status.kind === 'demo' && <Info size={18} className="mt-0.5 shrink-0" />}
            {status.kind === 'error' && <AlertCircle size={18} className="mt-0.5 shrink-0" />}
            <div className="min-w-0 flex-1">
              {status.kind === 'sent' && (
                <p>
                  Sent to <strong className="break-all">{status.to}</strong>
                </p>
              )}
              {status.kind === 'demo' && (
                <p>
                  <strong>Demo mode: email not actually sent</strong>
                  <span className="block text-[12px]">Email keys aren’t set up on this deployment, so nothing was sent to {status.to}.</span>
                </p>
              )}
              {status.kind === 'error' && (
                <>
                  <p>
                    <strong>Couldn’t send:</strong> {status.message}
                  </p>
                  <button type="button" onClick={send} className="tap mt-1 inline-flex min-h-[36px] items-center gap-1 font-semibold underline">
                    <RotateCcw size={14} /> Retry
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
