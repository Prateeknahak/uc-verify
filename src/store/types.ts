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

/** An AI English translation of one customer note, kept with the exact text it was made from. */
export interface NoteTranslation {
  original: string;
  english: string;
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
  /**
   * English versions of the customer's notes, keyed by checklist item id or "rating".
   * An entry only counts while its `original` still matches the note, so an edited note is re-translated.
   */
  notesEnglish?: Record<string, NoteTranslation>;
}

export type EmailStatus =
  | { kind: 'sent'; to: string; at: number }
  | { kind: 'demo'; to: string; at: number }
  | { kind: 'error'; to: string; at: number; message: string };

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
