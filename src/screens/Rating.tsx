import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FileText } from 'lucide-react';
import { useBooking, useStore } from '../store/useStore';
import { Button, Card, StickyCTA, Stars, TopBar } from '../components/ui';
import { ServiceHeader } from '../components/ServiceHeader';
import NotFound from '../components/NotFound';

const OVERALL_WORDS = ['', 'Poor', 'Below average', 'Okay', 'Good', 'Excellent'];

/** S11 */
export default function Rating() {
  const { id } = useParams();
  const booking = useBooking(id);
  const navigate = useNavigate();
  const setRatings = useStore((s) => s.setRatings);
  const completeVerification = useStore((s) => s.completeVerification);

  const initial = booking?.verification?.ratings;
  const [overall, setOverall] = useState(initial?.overall ?? 0);
  const [quality, setQuality] = useState(initial?.quality ?? 0);
  const [professional, setProfessional] = useState(initial?.professional ?? 0);
  const [comment, setComment] = useState(initial?.comment ?? '');

  if (!booking) return <NotFound what="booking" />;

  const generate = () => {
    if (!overall) return;
    setRatings(booking.id, { overall, quality, professional, comment: comment.trim() });
    completeVerification(booking.id);
    navigate(`/v/${booking.id}/report`);
  };

  return (
    <div className="pb-28">
      <TopBar title="Rate your service" fallback={`/v/${booking.id}/check`} />
      <div className="space-y-4 px-4 pt-4">
        <ServiceHeader booking={booking} />

        <Card className="p-4">
          <h2 className="text-[18px] font-bold">
            Overall rating <span className="text-[#B91C1C]" aria-hidden>*</span>
          </h2>
          <p className="text-[13px] text-muted">Required</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-3">
            <Stars value={overall} onChange={setOverall} size={34} label="Overall rating" />
            <span className="text-[14px] font-semibold text-muted" aria-live="polite">
              {OVERALL_WORDS[overall]}
            </span>
          </div>
        </Card>

        <Card className="divide-y divide-line">
          {[
            { label: 'Work quality', value: quality, set: setQuality },
            { label: 'Professional', value: professional, set: setProfessional },
          ].map((r) => (
            <div key={r.label} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
              <span className="text-[15px] font-semibold">{r.label}</span>
              <Stars value={r.value} onChange={r.set} size={24} label={`${r.label} rating`} />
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
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="What went well, or what could be better"
            className="mt-2 w-full resize-none rounded-xl border border-line px-3 py-2.5 text-[16px] outline-none placeholder:text-[#A3A3A3] focus:border-brand focus:ring-2 focus:ring-brand/15"
          />
        </Card>
      </div>

      <StickyCTA>
        <Button block disabled={!overall} onClick={generate}>
          <FileText size={18} /> Generate my report
        </Button>
      </StickyCTA>
    </div>
  );
}
