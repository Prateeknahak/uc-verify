/**
 * Sends email through EmailJS, only to the address the customer typed in. Nothing goes to Urban Company
 * or the professional.
 * Template variables: {{to_email}}, {{subject}}, {{{message}}} (HTML).
 * When the keys are missing the app runs in demo mode and says so honestly.
 */
const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID as string | undefined;
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID as string | undefined;
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY as string | undefined;

export const emailConfigured = Boolean(SERVICE_ID && TEMPLATE_ID && PUBLIC_KEY);

/** Hard guard: the app never emails an Urban Company address, even if one is typed in. */
const isUcDomain = (addr: string) => /@([a-z0-9-]+\.)*(urbancompany|urbanclap)\.[a-z.]+$/i.test(addr.trim());

export type SendResult = { kind: 'sent' } | { kind: 'demo' } | { kind: 'error'; message: string };

export async function sendEmail(to: string, subject: string, html: string): Promise<SendResult> {
  if (isUcDomain(to)) return { kind: 'error', message: 'This prototype never sends email to Urban Company addresses. Please use your own email.' };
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
