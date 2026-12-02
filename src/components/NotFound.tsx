import { Link } from 'react-router-dom';
import { SearchX } from 'lucide-react';
import { EmptyState, TopBar } from './ui';

export default function NotFound({ what = 'page' }: { what?: string }) {
  return (
    <div>
      <TopBar title="Not found" />
      <EmptyState
        icon={<SearchX size={28} />}
        title={`We couldn’t find that ${what}`}
        text="It may have been removed from this device."
        action={
          <Link to="/" className="tap inline-flex min-h-[48px] items-center rounded-xl bg-brand px-5 font-semibold text-white">
            Back to home
          </Link>
        }
      />
    </div>
  );
}
