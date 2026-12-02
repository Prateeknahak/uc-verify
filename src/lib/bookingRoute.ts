import type { Booking } from '../store/types';

/** Where tapping a booking should take the customer, based on how far it got. */
export function routeForBooking(b: Booking): string {
  const v = b.verification?.status;
  if (v === 'verified') return `/v/${b.id}/report`;
  if (b.closedAt) return `/v/${b.id}/done`;
  if (v === 'skipped') return b.reminder ? `/v/${b.id}/close` : `/v/${b.id}/reminder`;
  if (v === 'in_progress') return `/v/${b.id}/check`;
  if (b.kind === 'demo') {
    if (b.status === 'scheduled') return `/booking/${b.id}`;
    if (!b.finishedAt) return `/booking/${b.id}/live`;
  }
  return `/v/${b.id}/intro`;
}

export function statusLabel(b: Booking): string {
  if (b.closedAt) return b.verification?.status === 'verified' ? 'Completed · Verified' : 'Completed · Skipped';
  const v = b.verification?.status;
  if (v === 'verified') return 'Verified · Not closed';
  if (v === 'skipped') return 'Check skipped';
  if (v === 'in_progress') return 'Verifying';
  if (b.status === 'scheduled') return 'Scheduled';
  if (b.status === 'in_progress') return b.finishedAt ? 'Ready to verify' : 'In progress';
  return 'Open';
}
