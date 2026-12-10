import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import clsx from 'clsx';
import { CalendarPlus, Plus, Search } from 'lucide-react';
import { PageHeader } from '../components/layout/AppShell';
import { Button, EmptyState, ErrorState, Skeleton } from '../components/ui';
import { EventCard } from '../components/EventCard';
import { useApi } from '../hooks/useApi';

const TABS = [
  { value: '', label: 'All' },
  { value: 'published', label: 'Published' },
  { value: 'draft', label: 'Drafts' },
  { value: 'unpublished', label: 'Unpublished' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function EventsList() {
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const { data, loading, error, reload } = useApi(`/events${status ? `?status=${status}` : ''}`);

  const events = useMemo(() => (data?.events || []).filter((e) => e.name.toLowerCase().includes(q.toLowerCase())), [data, q]);

  return (
    <>
      <PageHeader title="Events" description="Every event your organization has created." actions={<Button to="/dashboard/events/new" icon={Plus}>Create event</Button>} />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="scrollbar-thin flex gap-1 overflow-x-auto rounded-xl bg-white p-1 shadow-soft ring-1 ring-neutral-200/80">
          {TABS.map((t) => (
            <button key={t.value} onClick={() => setStatus(t.value)} className={clsx('relative whitespace-nowrap rounded-lg px-3.5 py-1.5 text-sm font-semibold transition', status === t.value ? 'text-white' : 'text-ink-muted hover:text-ink')}>
              {status === t.value && <motion.span layoutId="events-tab" className="absolute inset-0 rounded-lg bg-ink" transition={{ type: 'spring', damping: 28, stiffness: 320 }} />}
              <span className="relative">{t.label}</span>
            </button>
          ))}
        </div>
        <div className="relative sm:w-72">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
          <input className="input pl-10" placeholder="Search events" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : loading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-72" />)}</div>
      ) : events.length ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{events.map((e, i) => <EventCard key={e._id} event={e} index={i} />)}</div>
      ) : (
        <EmptyState
          icon={CalendarPlus}
          title={q || status ? 'No events match' : 'No events yet'}
          description={q || status ? 'Try a different filter or search term.' : 'Create your first event — it takes about two minutes.'}
          action={!q && !status && <Button to="/dashboard/events/new" icon={Plus}>Create event</Button>}
        />
      )}
    </>
  );
}
