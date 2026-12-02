const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function randomCode(len = 6): string {
  const bytes = new Uint8Array(len);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('');
}

/** Demo booking ID shown to the customer: UCD- plus 6 characters. */
export const demoBookingId = () => `UCD-${randomCode(6)}`;
/** Internal ID for a self-reported (Path A) verification. Shown as "Self-reported". */
export const selfReportId = () => `SR-${randomCode(6)}`;
export const reminderId = () => `RM-${randomCode(6)}`;
