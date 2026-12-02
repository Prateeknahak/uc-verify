/**
 * Sends email through EmailJS, only to the address the customer typed in.
 * Template variables: {{to_email}}, {{subject}}, {{{message}}} (HTML).
 * When the keys are missing the app runs in demo mode and says so honestly.
 */
const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID as string | undefined;
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID as string | undefined;
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY as string | undefined;

const DEMO_INBOX = (import.meta.env.VITE_DEMO_UC_INBOX as string | undefined)?.trim() || '';

export const emailConfigured = Boolean(SERVICE_ID && TEMPLATE_ID && PUBLIC_KEY);

/**
 * The demo "UC Quality Team" inbox is the prototype owner's own address, set at build time.
 * As a hard guard, any address on an Urban Company domain is refused, so a real UC inbox can never be reached.
 */
const isUcDomain = (addr: string) => /@([a-z0-9-]+\.)*(urbancompany|urbanclap)\.[a-z.]+$/i.test(addr);
export const demoInboxStatus: 'ok' | 'not_configured' | 'blocked' = !DEMO_INBOX ? 'not_configured' : isUcDomain(DEMO_INBOX) ? 'blocked' : 'ok';

export type CopyResult = { kind: 'sent' } | { kind: 'demo' } | { kind: 'not_configured' } | { kind: 'blocked' } | { kind: 'error'; message: string };

/** Send a copy to the demo inbox only. Never to any other address. */
export async function sendDemoInboxCopy(subject: string, html: string): Promise<CopyResult> {
  if (demoInboxStatus !== 'ok') return { kind: demoInboxStatus };
  if (!emailConfigured) return { kind: 'demo' };
  const banner =
    '<p style="font-family:Arial,sans-serif;font-size:13px;background:#FEF6DC;color:#854D0E;padding:10px 12px;border-radius:8px;margin:0 0 16px;">Demo copy for the "UC Quality Team" (prototype inbox). In the real app this would reach Urban Company\'s quality team. This prototype is not affiliated with Urban Company.</p>';
  const r = await sendEmail(DEMO_INBOX, `[Demo quality copy] ${subject}`, banner + html);
  return r;
}

export type SendResult = { kind: 'sent' } | { kind: 'demo' } | { kind: 'error'; message: string };

export async function sendEmail(to: string, subject: string, html: string): Promise<SendResult> {
  if (!emailConfigured) {
    await new Promise((r) => setTimeout(r, 500));
    return { kind: 'demo' };
  }
  try {
    const emailjs = (await import('@emailjs/browser')).default;
    await emailjs.send(
      SERVICE_ID!,
      TEMPLATE_ID!,
      { to_email: to, subject, message: html },
      { publicKey: PUBLIC_KEY! },
    );
    return { kind: 'sent' };
  } catch (err: unknown) {
    const e = err as { text?: string; message?: string; status?: number };
    const message = e?.text || e?.message || 'Could not send the email. Please try again.';
    return { kind: 'error', message: e?.status ? `${message} (code ${e.status})` : message };
  }
}
