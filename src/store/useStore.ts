import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type {
  Address,
  Booking,
  DemoDraft,
  EmailStatus,
  ItemAnswer,
  LeaveValue,
  NoteTranslation,
  Profile,
  Ratings,
  Reminder,
  Session,
  SummaryResult,
} from './types';
import { reportNotes } from '../lib/report';

const SAMPLE_ADDRESS: Address = {
  id: 'addr-sample',
  label: 'Home (sample)',
  flat: 'Flat 402',
  building: 'Lakeview Residency',
  street: '12th Main Road, HSR Layout, Bengaluru',
  landmark: 'Near the park',
  sample: true,
};

/** Sign-up values while moving between the number and OTP screens, plus the history index where the flow began. */
interface SignupDraft {
  name: string;
  phone: string;
  startIdx?: number;
}

interface State {
  session: Session | null;
  /** Sign-up form values while moving between the number and OTP screens. Not persisted. */
  signupDraft: SignupDraft;
  profile: Profile;
  bookings: Record<string, Booking>;
  bookingOrder: string[];
  reminders: Record<string, Reminder>;
  addresses: Address[];
  draft: DemoDraft;

  setProfile: (p: Partial<Profile>) => void;
  setSignupDraft: (d: Partial<SignupDraft>) => void;
  login: (name: string, phone: string) => void;
  continueAsGuest: () => void;
  logout: () => void;
  saveEdit: (id: string, data: { answers: Record<string, ItemAnswer>; leave: Record<string, LeaveValue>; ratings: Ratings }) => void;
  addBooking: (b: Booking) => void;
  updateBooking: (id: string, patch: Partial<Booking>) => void;
  removeBooking: (id: string) => void;

  startVerification: (id: string) => void;
  setAnswer: (id: string, itemId: string, patch: Partial<ItemAnswer>) => void;
  setLeave: (id: string, qId: string, value: LeaveValue) => void;
  fillVerification: (id: string, answers: Record<string, ItemAnswer>, leave: Record<string, LeaveValue>, ratings?: Ratings) => void;
  setRatings: (id: string, ratings: Ratings) => void;
  completeVerification: (id: string) => void;
  skipVerification: (id: string) => void;
  setSummary: (id: string, summary: SummaryResult) => void;
  setNoteTranslations: (id: string, translations: Record<string, NoteTranslation>) => void;
  setEmailStatus: (id: string, status: EmailStatus) => void;

  saveReminder: (r: Reminder) => void;
  declineReminder: (bookingId: string) => void;
  removeReminder: (id: string) => void;
  setReminderEmail: (id: string, status: EmailStatus) => void;

  addAddress: (a: Address) => void;
  setDraft: (patch: Partial<DemoDraft>) => void;
  resetDraft: () => void;
  clearAll: () => void;
}

const firstName = (n: string) => n.trim().split(/\s+/)[0] ?? '';

const initial = {
  session: null as Session | null,
  signupDraft: { name: '', phone: '' } as SignupDraft,
  profile: { name: '', email: '' },
  bookings: {} as Record<string, Booking>,
  bookingOrder: [] as string[],
  reminders: {} as Record<string, Reminder>,
  addresses: [SAMPLE_ADDRESS],
  draft: {} as DemoDraft,
};

export const useStore = create<State>()(
  persist(
    (set, get) => {
      const patchBooking = (id: string, fn: (b: Booking) => Booking) =>
        set((s) => (s.bookings[id] ? { bookings: { ...s.bookings, [id]: fn(s.bookings[id]) } } : s));

      return {
        ...initial,

        setProfile: (p) => set((s) => ({ profile: { ...s.profile, ...p } })),

        setSignupDraft: (d) => set((s) => ({ signupDraft: { ...s.signupDraft, ...d } })),

        login: (name, phone) =>
          set((s) => ({
            session: { kind: 'user', name: name.trim(), phone, since: Date.now() },
            profile: { ...s.profile, name: firstName(name) },
            signupDraft: { name: '', phone: '' },
          })),

        continueAsGuest: () => set({ session: { kind: 'guest' }, signupDraft: { name: '', phone: '' } }),

        // Bookings, reports and reminders stay on the phone; personal details are cleared.
        logout: () => set({ session: null, profile: { name: '', email: '' }, signupDraft: { name: '', phone: '' } }),

        saveEdit: (id, { answers, leave, ratings }) =>
          patchBooking(id, (b) => {
            if (!b.verification) return b;
            const clean: Record<string, ItemAnswer> = {};
            for (const [k, a] of Object.entries(answers)) clean[k] = a.value === 'done' ? { ...a, fixedOnSpot: false } : a;
            return {
              ...b,
              verification: {
                ...b.verification,
                status: 'verified',
                answers: clean,
                leave,
                ratings,
                editedAt: Date.now(),
                rev: (b.verification.rev ?? 0) + 1,
                summary: undefined,
              },
            };
          }),

        addBooking: (b) =>
          set((s) => ({
            bookings: { ...s.bookings, [b.id]: b },
            bookingOrder: [b.id, ...s.bookingOrder.filter((x) => x !== b.id)],
          })),

        updateBooking: (id, patch) => patchBooking(id, (b) => ({ ...b, ...patch })),

        removeBooking: (id) =>
          set((s) => {
            const { [id]: _removed, ...rest } = s.bookings;
            void _removed;
            return { bookings: rest, bookingOrder: s.bookingOrder.filter((x) => x !== id) };
          }),

        startVerification: (id) =>
          patchBooking(id, (b) => ({
            ...b,
            verification:
              b.verification && b.verification.status === 'in_progress'
                ? b.verification
                : { status: 'in_progress', answers: {}, leave: {} },
          })),

        setAnswer: (id, itemId, patch) =>
          patchBooking(id, (b) => {
            const v = b.verification ?? { status: 'in_progress' as const, answers: {}, leave: {} };
            const prev = v.answers[itemId] ?? {};
            const next: ItemAnswer = { ...prev, ...patch };
            if (next.value === 'done') {
              next.fixedOnSpot = false;
            }
            return { ...b, verification: { ...v, summary: undefined, rev: (v.rev ?? 0) + 1, answers: { ...v.answers, [itemId]: next } } };
          }),

        setLeave: (id, qId, value) =>
          patchBooking(id, (b) => {
            const v = b.verification ?? { status: 'in_progress' as const, answers: {}, leave: {} };
            return { ...b, verification: { ...v, summary: undefined, rev: (v.rev ?? 0) + 1, leave: { ...v.leave, [qId]: value } } };
          }),

        fillVerification: (id, answers, leave, ratings) =>
          patchBooking(id, (b) => ({
            ...b,
            verification: { status: 'in_progress', answers, leave, ratings, rev: (b.verification?.rev ?? 0) + 1 },
          })),

        setRatings: (id, ratings) =>
          patchBooking(id, (b) =>
            b.verification ? { ...b, verification: { ...b.verification, ratings, summary: undefined, rev: (b.verification.rev ?? 0) + 1 } } : b,
          ),

        completeVerification: (id) =>
          patchBooking(id, (b) =>
            b.verification
              ? {
                  ...b,
                  finishedAt: b.finishedAt ?? (b.kind === 'demo' ? Date.now() : undefined),
                  verification: { ...b.verification, status: 'verified', completedAt: Date.now() },
                }
              : b,
          ),

        skipVerification: (id) =>
          patchBooking(id, (b) => ({
            ...b,
            finishedAt: b.finishedAt ?? (b.kind === 'demo' ? Date.now() : undefined),
            verification: { status: 'skipped', answers: {}, leave: {} },
          })),

        // Ignore a summary that was requested for an older revision of the answers.
        setSummary: (id, summary) =>
          patchBooking(id, (b) =>
            b.verification && (summary.rev ?? 0) === (b.verification.rev ?? 0) ? { ...b, verification: { ...b.verification, summary } } : b,
          ),

        // Keep only translations whose original still matches the note (a note edited meanwhile is ignored).
        setNoteTranslations: (id, translations) =>
          patchBooking(id, (b) => {
            if (!b.verification) return b;
            const current = new Map(reportNotes(b).map((n) => [n.id, n.text]));
            const fresh = Object.fromEntries(Object.entries(translations).filter(([k, t]) => current.get(k) === t.original && t.english.trim()));
            if (!Object.keys(fresh).length) return b;
            return { ...b, verification: { ...b.verification, notesEnglish: { ...b.verification.notesEnglish, ...fresh } } };
          }),

        setEmailStatus: (id, status) => {
          patchBooking(id, (b) => ({ ...b, email: status }));
          if (status.kind !== 'error') set((s) => ({ profile: { ...s.profile, email: status.to } }));
        },

        saveReminder: (r) => {
          const s = get();
          const booking = s.bookings[r.bookingId];
          // Replace any earlier reminder for the same booking.
          const reminders = { ...s.reminders };
          if (booking?.reminder?.status === 'set') delete reminders[booking.reminder.reminderId];
          reminders[r.id] = r;
          set({ reminders });
          patchBooking(r.bookingId, (b) => ({ ...b, reminder: { status: 'set', reminderId: r.id } }));
        },

        declineReminder: (bookingId) =>
          set((s) => {
            const b = s.bookings[bookingId];
            if (!b) return s;
            const reminders = { ...s.reminders };
            if (b.reminder?.status === 'set') delete reminders[b.reminder.reminderId];
            return { reminders, bookings: { ...s.bookings, [bookingId]: { ...b, reminder: { status: 'declined' } } } };
          }),

        removeReminder: (id) =>
          set((s) => {
            const r = s.reminders[id];
            const { [id]: _gone, ...rest } = s.reminders;
            void _gone;
            const bookings = { ...s.bookings };
            if (r && bookings[r.bookingId]?.reminder?.status === 'set') {
              const { reminder: _old, ...b } = bookings[r.bookingId];
              void _old;
              bookings[r.bookingId] = b;
            }
            return { reminders: rest, bookings };
          }),

        setReminderEmail: (id, status) =>
          set((s) => (s.reminders[id] ? { reminders: { ...s.reminders, [id]: { ...s.reminders[id], email: status } } } : s)),

        addAddress: (a) => set((s) => ({ addresses: [...s.addresses, a] })),
        setDraft: (patch) => set((s) => ({ draft: { ...s.draft, ...patch } })),
        resetDraft: () => set({ draft: {} }),
        clearAll: () => set({ ...initial }),
      };
    },
    {
      name: 'uc-verify-store',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        session: s.session,
        profile: s.profile,
        bookings: s.bookings,
        bookingOrder: s.bookingOrder,
        reminders: s.reminders,
        addresses: s.addresses,
        draft: s.draft,
      }),
    },
  ),
);

export const useBooking = (id: string | undefined) => useStore((s) => (id ? s.bookings[id] : undefined));
