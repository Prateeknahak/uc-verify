import type { CategoryId } from '../data/catalog';

export type ItemValue = 'done' | 'fix' | 'notdone';
export type LeaveValue = 'yes' | 'partly' | 'no';

export interface ItemAnswer {
  value?: ItemValue;
  comment?: string;
  fixedOnSpot?: boolean;
}

export interface Ratings {
  overall: number;
  quality: number;
  professional: number;
  comment: string;
}

export interface SummaryResult {
  text: string;
  source: 'ai' | 'template';
  /** The answers revision this summary was written for (see Verification.rev). */
  rev?: number;
}

export interface Verification {
  status: 'in_progress' | 'verified' | 'skipped';
  answers: Record<string, ItemAnswer>;
  leave: Record<string, LeaveValue>;
  ratings?: Ratings;
  completedAt?: number;
  /** Set when the customer edits a finished report. */
  editedAt?: number;
  /** Bumped on every edit so a stale AI summary is never shown for newer answers. */
  rev?: number;
  summary?: SummaryResult;
}

/** Result of the optional copy to the demo "UC Quality Team" inbox (the prototype owner's own inbox). */
export type CopyStatus =
  | { kind: 'sent' }
  | { kind: 'demo' }
  | { kind: 'not_configured' }
  | { kind: 'blocked' }
  | { kind: 'error'; message: string };

export type EmailStatus =
  | { kind: 'sent'; to: string; at: number; copy?: CopyStatus }
  | { kind: 'demo'; to: string; at: number; copy?: CopyStatus }
  | { kind: 'error'; to: string; at: number; message: string; copy?: CopyStatus };

export interface Booking {
  id: string;
  kind: 'demo' | 'self';
  /** true when created from a "Try a sample" button */
  sample?: boolean;
  scenario?: 1 | 2 | 3;
  categoryId: CategoryId;
  serviceId: string;
  customerName: string;
  proName?: string;
  /** YYYY-MM-DD, the day the service happened (or is scheduled) */
  serviceDate: string;
  /** For demo bookings: the date originally picked in the slot screen */
  scheduledDate?: string;
  slotTime?: string;
  address?: string;
  price?: number;
  status: 'scheduled' | 'in_progress' | 'completed';
  createdAt: number;
  startedAt?: number;
  finishedAt?: number;
  closedAt?: number;
  verification?: Verification;
  email?: EmailStatus;
  reminder?: { status: 'set'; reminderId: string } | { status: 'declined' };
}

export interface Reminder {
  id: string;
  bookingId: string;
  categoryId: CategoryId;
  serviceName: string;
  /** YYYY-MM-DD */
  date: string;
  intervalLabel: string;
  createdAt: number;
  email?: EmailStatus;
}

export interface Address {
  id: string;
  label: string;
  flat: string;
  building: string;
  street: string;
  landmark?: string;
  instructions?: string;
  sample?: boolean;
}

export interface DemoDraft {
  serviceId?: string;
  proName?: string;
  date?: string;
  time?: string;
  addressId?: string;
}

/**
 * Demo sign-in, kept only in this browser's localStorage.
 * The phone number is never sent anywhere: not to EmailJS, the AI function, reports or PDFs.
 */
export type Session = { kind: 'guest' } | { kind: 'user'; name: string; phone: string; since: number };

export interface Profile {
  name: string;
  email: string;
}
