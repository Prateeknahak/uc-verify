import { useState } from 'react';
import { AlertCircle, CheckCircle2, Info, Loader2, Mail, RotateCcw } from 'lucide-react';
import type { CopyStatus, EmailStatus } from '../store/types';
import { isValidEmail } from '../lib/email';
import { sendDemoInboxCopy, sendEmail } from '../lib/sendEmail';
import { Button, cx, inputCls } from './ui';

function copyText(c: CopyStatus): { text: string; tone: 'good' | 'muted' | 'bad' } {
  switch (c.kind) {
    case 'sent':
      return { text: 'Copy sent to the UC Quality Team demo inbox', tone: 'good' };
    case 'demo':
      return { text: 'Demo mode: copy to the demo inbox not actually sent', tone: 'muted' };
    case 'not_configured':
      return { text: 'Demo inbox not set up on this deployment, so no copy was sent', tone: 'muted' };
    case 'blocked':
      return { text: 'Copy not sent: the demo inbox is not allowed to be a real Urban Company address', tone: 'bad' };
    case 'error':
      return { text: `Copy to the demo inbox failed: ${c.message}`, tone: 'bad' };
  }
}

/**
 * Email field + send button + honest status.
 * The main email goes only to the address typed here. With `withDemoCopy`, an optional copy goes
 * only to the prototype's demo inbox (VITE_DEMO_UC_INBOX), never to a real Urban Company address.
 */
export function EmailBox({
  idPrefix,
  initialEmail,
  status,
  buttonLabel,
  build,
  onResult,
  disabled,
  withDemoCopy,
}: {
  idPrefix: string;
  initialEmail: string;
  status?: EmailStatus;
  buttonLabel: string;
  build: () => { subject: string; html: string };
  onResult: (s: EmailStatus) => void;
  disabled?: boolean;
  withDemoCopy?: boolean;
}) {
  const [email, setEmail] = useState(initialEmail);
  const [copy, setCopy] = useState(true);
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
    const [r, c] = await Promise.all([sendEmail(to, subject, html), withDemoCopy && copy ? sendDemoInboxCopy(subject, html) : Promise.resolve(undefined)]);
    setSending(false);
    const at = Date.now();
    const copyStatus = c as CopyStatus | undefined;
    onResult(r.kind === 'error' ? { kind: 'error', to, at, message: r.message, copy: copyStatus } : { kind: r.kind, to, at, copy: copyStatus });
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

      {withDemoCopy && (
        <div className="mt-3 rounded-xl bg-[#F8F8F8] p-3">
          <label className="tap flex min-h-[44px] cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={copy}
              onChange={(e) => setCopy(e.target.checked)}
              className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded accent-brand"
            />
            <span className="text-[14px] font-medium leading-snug">Also send a copy to UC Quality Team (demo inbox)</span>
          </label>
          <p className="ml-8 text-[12px] leading-snug text-muted">
            In the real app this would reach Urban Company’s quality team. In this prototype it goes to a demo inbox.
          </p>
        </div>
      )}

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
              {status.copy && (
                <p
                  className={cx(
                    'mt-1 text-[12px]',
                    copyText(status.copy).tone === 'good' && 'text-[#166534]',
                    copyText(status.copy).tone === 'muted' && 'text-[#5C5C5C]',
                    copyText(status.copy).tone === 'bad' && 'text-[#991B1B]',
                  )}
                >
                  {copyText(status.copy).text}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
