import { getCategory, getService } from '../data/catalog';
import type { Booking } from '../store/types';
import { formatMedium } from '../lib/dates';
import { Card, DemoTag, IconTile } from './ui';

/** Compact card naming the service being verified. Shows the demo tag for Path B bookings. */
export function ServiceHeader({ booking, className }: { booking: Booking; className?: string }) {
  const category = getCategory(booking.categoryId)!;
  const service = getService(booking.serviceId);
  return (
    <div className={className}>
      {booking.kind === 'demo' && <DemoTag className="mb-3" />}
      {booking.sample && (
        <span className="mb-3 ml-1 inline-flex rounded-md bg-[#FEF6DC] px-2 py-1 text-[11px] font-medium text-warn">Sample scenario</span>
      )}
      <Card className="flex items-center gap-3 p-3">
        <IconTile category={category} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-semibold">{service?.name}</p>
          <p className="truncate text-[13px] text-muted">
            {formatMedium(booking.serviceDate)}
            {booking.proName ? ` · ${booking.proName}` : ''}
            {booking.kind === 'demo' ? ` · ${booking.id}` : ''}
          </p>
        </div>
      </Card>
    </div>
  );
}
