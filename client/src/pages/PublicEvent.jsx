import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CalendarX2 } from 'lucide-react';
import { EventPage } from '../components/event-page/EventPage';
import { Button, PageLoader } from '../components/ui';
import { useApi } from '../hooks/useApi';

/** Module 7: the public event page at /event/:slug — no login required. */
export default function PublicEvent() {
  const { slug } = useParams();
  const { data, loading, error } = useApi(`/public/events/${slug}`);

  useEffect(() => {
    if (data?.event) document.title = `${data.event.name} · Eventora`;
    return () => {
      document.title = 'Eventora — Events, beautifully managed';
    };
  }, [data]);

  if (loading) return <PageLoader label="Loading event…" />;
  if (error || !data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-soft"><CalendarX2 className="h-8 w-8 text-brand-500" /></div>
        <h1 className="mt-6 text-2xl font-extrabold text-ink">Event not found</h1>
        <p className="mt-2 max-w-sm text-ink-muted">{error || 'This event does not exist, or the organizer has unpublished it.'}</p>
        <Button to="/" className="mt-6">Back to Eventora</Button>
        <Link to="/#events" className="mt-3 text-sm font-semibold text-brand-600 hover:underline">Browse other events</Link>
      </div>
    );
  }
  return <EventPage event={data.event} tickets={data.event.tickets} state={data.registrationState} />;
}
