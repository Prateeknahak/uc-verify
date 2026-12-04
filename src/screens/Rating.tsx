import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FileText } from 'lucide-react';
import { useBooking, useStore } from '../store/useStore';
import type { Ratings } from '../store/types';
import { Button, Card, StickyCTA, Stars, TopBar } from '../components/ui';
import { ServiceHeader } from '../components/ServiceHeader';
import NotFound from '../components/NotFound';

const OVERALL_WORDS = ['', 'Poor', 'Below average', 'Okay', 'Good', 'Excellent'];

/** Star ratings + comment. Used by the rating screen and the edit screen. */
export function RatingsForm({ value, onChange }: { value: Ratings; onChange: (r: Ratings) => void }) {
  const set = (patch: Partial<Ratings>) => onChange({ ...value, ...patch });
  return (
    <>
      <Card className="p-4">
        <h2 className="text-[18px] font-bold">
          Overall experience <span className="text-[#B91C1C]" aria-hidden>*</span>
        </h2>
        <p className="text-[13px] text-muted">Required</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-3">
          <Stars value={value.overall} onChange={(n) => set({ overall: n })} size={34} label="Overall rating" />
          <span className="text-[14px] font-semibold text-muted" aria-live="polite">
            {OVERALL_WORDS[value.overall]}
          </span>
        </div>
      </Card>

      <Card className="divide-y divide-line">
        {[
          { label: 'Work quality', key: 'quality' as const },
          { label: 'Professional', key: 'professional' as const },
        ].map((r) => (
          <div key={r.label} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
            <span className="text-[15px] font-semibold">{r.label}</span>
            <Stars value={value[r.key]} onChange={(n) => set({ [r.key]: n })} size={24} label={`${r.label} rating`} />
          </div>
        ))}
      </Card>

      <Card className="p-4">
        <label htmlFor="comment" className="text-[15px] font-semibold">
          Anything else? <span className="font-normal text-muted">(optional)</span>
        </label>
        <textarea
          id="comment"
          rows={3}
          maxLength={400}
          value={value.comment}
          onChange={(e) => set({ comment: e.target.value })}
          placeholder="What went well, or what could be better"
          className="mt-2 w-full resize-none rounded-xl border border-line px-3 py-2.5 text-[16px] outline-none placeholder:text-[#A3A3A3] focus:border-brand focus:ring-2 focus:ring-brand/15"
        />
      </Card>
    </>
  );
}

/** S11 */
export default function Rating() {
  const { id } = useParams();
  const booking = useBooking(id);
  const navigate = useNavigate();
  const setRatings = useStore((s) => s.setRatings);
  const completeVerification = useStore((s) => s.completeVerification);

  const initial = booking?.verification?.ratings;
  const [ratings, setLocal] = useState<Ratings>({
    overall: initial?.overall ?? 0,
    quality: initial?.quality ?? 0,
    professional: initial?.professional ?? 0,
    comment: initial?.comment ?? '',
  });

  if (!booking) return <NotFound what="booking" />;

  const generate = () => {
    if (!ratings.overall) return;
    setRatings(booking.id, { ...ratings, comment: ratings.comment.trim() });
    completeVerification(booking.id);
    navigate(`/v/${booking.id}/review`);
  };

  return (
    <div className="pb-28">
      <TopBar title="Rate your service" fallback={`/v/${booking.id}/check`} />
      <div className="space-y-4 px-4 pt-4">
        <ServiceHeader booking={booking} />
        <RatingsForm value={ratings} onChange={setLocal} />
      </div>

      <StickyCTA>
        <Button block disabled={!ratings.overall} onClick={generate}>
          <FileText size={18} /> Generate my report
        </Button>
      </StickyCTA>
    </div>
  );
}
