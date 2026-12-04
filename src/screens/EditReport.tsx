import { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Save } from 'lucide-react';
import { useBooking, useStore } from '../store/useStore';
import type { ItemAnswer, LeaveValue, Ratings } from '../store/types';
import { Button, StickyCTA, TopBar } from '../components/ui';
import { ServiceHeader } from '../components/ServiceHeader';
import NotFound from '../components/NotFound';
import { ChecklistForm, checklistProgress } from './Checklist';
import { RatingsForm } from './Rating';

/**
 * Edit a generated report: the same checklist with every answer kept, plus ratings and comments.
 * Changes stay in a local copy until Save. Cancel (or the phone's back gesture) discards them.
 */
export default function EditReport() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const fromParam = params.get('from');
  const from = fromParam === 'review' ? 'review' : 'report';
  const booking = useBooking(id);
  const navigate = useNavigate();
  const saveEdit = useStore((s) => s.saveEdit);
  const v = booking?.verification;

  const [answers, setAnswers] = useState<Record<string, ItemAnswer>>(() => JSON.parse(JSON.stringify(v?.answers ?? {})));
  const [leave, setLeave] = useState<Record<string, LeaveValue>>(() => ({ ...(v?.leave ?? {}) }));
  const [ratings, setRatings] = useState<Ratings>(() => ({
    overall: v?.ratings?.overall ?? 0,
    quality: v?.ratings?.quality ?? 0,
    professional: v?.ratings?.professional ?? 0,
    comment: v?.ratings?.comment ?? '',
  }));

  if (!booking || !v) return <NotFound what="report" />;
  if (v.status !== 'verified') return <NotFound what="report to edit" />;

  const target = `/v/${booking.id}/${from}`;
  const canGoBack = ((window.history.state as { idx?: number } | null)?.idx ?? 0) > 0;
  // Cancel: go back to wherever Edit was opened from, without saving.
  const cancel = () => (canGoBack ? navigate(-1) : navigate(fromParam === 'bookings' ? '/bookings' : target, { replace: true }));
  // After saving: show the regenerated report. Pop the edit screen off history so back never returns to it.
  const afterSave = () => (canGoBack && fromParam !== 'bookings' ? navigate(-1) : navigate(target, { replace: true }));

  const { allDone } = checklistProgress(booking.serviceId, answers, leave);
  const valid = allDone && ratings.overall > 0;

  const onAnswer = (itemId: string, p: Partial<ItemAnswer>) =>
    setAnswers((a) => {
      const next: ItemAnswer = { ...a[itemId], ...p };
      if (next.value === 'done') next.fixedOnSpot = false;
      return { ...a, [itemId]: next };
    });

  const save = () => {
    if (!valid) return;
    saveEdit(booking.id, { answers, leave, ratings: { ...ratings, comment: ratings.comment.trim() } });
    afterSave();
  };

  return (
    <div className="pb-28">
      <TopBar title="Edit report" onBack={cancel} />
      <ChecklistForm
        serviceId={booking.serviceId}
        answers={answers}
        leave={leave}
        onAnswer={onAnswer}
        onLeave={(qId, val) => setLeave((l) => ({ ...l, [qId]: val }))}
        header={
          <>
            <ServiceHeader booking={booking} />
            <p className="px-1 text-[14px] text-muted">Change any answer, comment or rating. Saving rewrites the report and its summary.</p>
          </>
        }
      />
      <div className="space-y-4 px-4 pt-6">
        <h2 className="text-[18px] font-bold">Ratings</h2>
        <RatingsForm value={ratings} onChange={setRatings} />
      </div>

      <StickyCTA>
        <Button variant="outline" className="flex-1" onClick={cancel}>
          Cancel
        </Button>
        <Button className="flex-1" disabled={!valid} onClick={save}>
          <Save size={18} /> Save
        </Button>
      </StickyCTA>
    </div>
  );
}
