import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import clsx from 'clsx';
import { ArrowLeft, Monitor, Smartphone } from 'lucide-react';
import { EventPage } from '../../components/event-page/EventPage';
import { toPreview } from '../../components/event-page/preview';
import { ErrorState, PageLoader } from '../../components/ui';
import { useApi } from '../../hooks/useApi';
import { useAuth } from '../../context/AuthContext';

/** Full-screen preview of the SAVED page, available before publishing. */
export default function EventPreview() {
  const { id } = useParams();
  const { org } = useAuth();
  const { data, loading, error } = useApi(`/events/${id}`);
  const [device, setDevice] = useState('desktop');

  if (loading) return <PageLoader />;
  if (error) return <div className="p-8"><ErrorState message={error} /></div>;
  const p = toPreview(data.event, org);

  return (
    <div className="flex min-h-screen flex-col bg-neutral-900">
      <div className="sticky top-0 z-50 flex h-12 items-center justify-between bg-neutral-900 px-4 text-white">
        <Link to={`/dashboard/events/${id}/landing`} className="flex items-center gap-1.5 text-sm font-semibold text-neutral-300 hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back to builder
        </Link>
        <span className="hidden text-xs font-bold uppercase tracking-widest text-amber sm:block">Preview — not visible to the public until published</span>
        <div className="flex rounded-lg bg-neutral-800 p-0.5">
          {[['desktop', Monitor], ['mobile', Smartphone]].map(([d, Icon]) => (
            <button key={d} onClick={() => setDevice(d)} className={clsx('rounded-md p-1.5', device === d ? 'bg-white text-ink' : 'text-neutral-400')} aria-label={`${d} view`}>
              <Icon className="h-4 w-4" />
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-1 justify-center">
        <div className={clsx('w-full bg-white transition-all duration-500', device === 'mobile' && 'my-6 max-w-[390px] overflow-hidden rounded-[2rem] ring-8 ring-neutral-700')}>
          <EventPage event={p.event} tickets={p.tickets} state={p.state} preview />
        </div>
      </div>
    </div>
  );
}
