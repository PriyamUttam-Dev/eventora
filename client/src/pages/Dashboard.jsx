import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Activity, ArrowRight, CalendarCheck, CalendarDays, CalendarPlus, History, Inbox, Plus, Users } from 'lucide-react';
import { PageHeader } from '../components/layout/AppShell';
import { Button, EmptyState, ErrorState, Skeleton, StatCard, StatusBadge } from '../components/ui';
import { TrendChart } from '../components/TrendChart';
import { useApi } from '../hooks/useApi';
import { useAuth } from '../context/AuthContext';
import { assetUrl } from '../lib/api';
import { fmtDate, fmtShortDate, fmtTime, fromNow } from '../lib/format';

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

function EventRow({ event }) {
  return (
    <Link to={`/dashboard/events/${event._id}`} className="group flex items-center gap-4 rounded-xl p-2.5 transition hover:bg-slate-50">
      <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-brand-50 text-brand-700">
        <span className="text-[10px] font-bold uppercase leading-none">{fmtShortDate(event.startsAt).split(' ')[1]}</span>
        <span className="text-lg font-extrabold leading-none">{fmtShortDate(event.startsAt).split(' ')[0]}</span>
      </div>
      {event.banner && <img src={assetUrl(event.banner)} alt="" className="hidden h-12 w-16 rounded-lg object-cover sm:block" />}
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-ink group-hover:text-brand-600">{event.name}</p>
        <p className="text-xs text-ink-muted">
          {fmtTime(event.startsAt)} · {event.registeredCount}/{event.maxRegistrations} registered
        </p>
      </div>
      <StatusBadge status={event.status} />
    </Link>
  );
}

export default function Dashboard() {
  const { org } = useAuth();
  const { data, loading, error, reload } = useApi('/dashboard');

  return (
    <>
      <PageHeader
        eyebrow={fmtDate(new Date())}
        title={`${greeting()}, ${org?.name?.split(' ')[0] || 'there'} 👋`}
        description="Here is what is happening across your events."
        actions={<Button to="/dashboard/events/new" icon={Plus}>Create event</Button>}
      />

      {error && <ErrorState message={error} onRetry={reload} />}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {loading || !data ? (
          [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-[124px]" />)
        ) : (
          <>
            <StatCard index={0} label="Total events" value={data.stats.totalEvents} icon={CalendarDays} accent="blue" />
            <StatCard index={1} label="Active events" value={data.stats.activeEvents} icon={Activity} accent="mint" hint="Published & not ended" />
            <StatCard index={2} label="Registrations" value={data.stats.totalRegistrations} icon={Users} accent="grape" />
            <StatCard index={3} label="Upcoming" value={data.stats.upcomingCount} icon={CalendarCheck} accent="coral" />
          </>
        )}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="card p-5 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-ink">Registrations</h2>
              <p className="text-xs text-ink-muted">Last 14 days, all events</p>
            </div>
            {data && <span className="text-2xl font-extrabold text-ink">{data.trend.reduce((s, d) => s + d.count, 0)}</span>}
          </div>
          {data ? <TrendChart data={data.trend} /> : <Skeleton className="h-[240px]" />}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 via-brand-500 to-grape p-6 text-white shadow-glow">
          <div className="absolute -right-10 -top-10 h-40 w-40 animate-float-slow rounded-full bg-white/10" />
          <div className="absolute -bottom-12 right-10 h-32 w-32 animate-float rounded-full bg-coral/30 blur-xl" />
          <CalendarPlus className="relative h-9 w-9" />
          <h2 className="relative mt-5 text-xl font-extrabold">Plan something new</h2>
          <p className="relative mt-2 text-sm text-white/80">A 5-step wizard creates the event, a ready-made landing page and a registration form.</p>
          <Button to="/dashboard/events/new" variant="secondary" className="relative mt-6 !border-0" iconRight={ArrowRight}>
            Create event
          </Button>
        </motion.div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-bold text-ink"><CalendarCheck className="h-4 w-4 text-brand-500" /> Upcoming events</h2>
            <Link to="/dashboard/events" className="text-xs font-bold text-brand-600 hover:underline">View all</Link>
          </div>
          {!data ? (
            <Skeleton className="h-40" />
          ) : data.upcoming.length ? (
            <div className="space-y-1">{data.upcoming.map((e) => <EventRow key={e._id} event={e} />)}</div>
          ) : (
            <EmptyState icon={CalendarPlus} title="No upcoming events" description="Create an event to start collecting registrations." action={<Button to="/dashboard/events/new" size="sm" icon={Plus}>Create event</Button>} />
          )}
        </div>

        <div className="card p-5">
          <h2 className="mb-3 flex items-center gap-2 font-bold text-ink"><Inbox className="h-4 w-4 text-grape" /> Recent registrations</h2>
          {!data ? (
            <Skeleton className="h-40" />
          ) : data.recentRegistrations.length ? (
            <ul className="divide-y divide-slate-100">
              {data.recentRegistrations.map((r, i) => (
                <motion.li key={r._id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }} className="flex items-center gap-3 py-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-100 to-violet-100 text-xs font-bold text-brand-700">
                    {r.fullName.split(' ').map((w) => w[0]).slice(0, 2).join('')}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">{r.fullName}</p>
                    <p className="truncate text-xs text-ink-muted">{r.event?.name} · {r.ticket?.name}</p>
                  </div>
                  <span className="shrink-0 text-xs text-ink-faint">{fromNow(r.createdAt)}</span>
                </motion.li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={Inbox} title="No registrations yet" description="Publish an event and share its link to get your first sign-ups." />
          )}
        </div>
      </div>

      {data?.past?.length > 0 && (
        <div className="card mt-6 p-5">
          <h2 className="mb-3 flex items-center gap-2 font-bold text-ink"><History className="h-4 w-4 text-ink-muted" /> Past events</h2>
          <div className="grid gap-1 md:grid-cols-2">{data.past.map((e) => <EventRow key={e._id} event={e} />)}</div>
        </div>
      )}
    </>
  );
}
