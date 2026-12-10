import { useOutletContext } from 'react-router-dom';
import { motion } from 'framer-motion';
import clsx from 'clsx';
import { Armchair, CheckCircle2, Circle, Eye, Lock, LockOpen, Percent, Users } from 'lucide-react';
import { Button, ErrorState, Skeleton, StatCard } from '../../components/ui';
import { TrendChart } from '../../components/TrendChart';
import { useApi } from '../../hooks/useApi';

const BAR_COLORS = ['from-brand-500 to-sky-400', 'from-grape to-fuchsia-400', 'from-coral to-amber-400', 'from-emerald-500 to-teal-400', 'from-slate-600 to-slate-400'];

export default function EventOverview() {
  const { event, registrationState, runAction, busy } = useOutletContext();
  const { data, loading, error, reload } = useApi(`/events/${event._id}/stats?v=${event.registeredCount}-${event.status}`);

  const checklist = [
    { done: Boolean(event.banner || event.landing?.hero?.bannerImage), label: 'Add a banner image', to: 'details' },
    { done: event.landing?.sections?.length > 0, label: 'Design the landing page', to: 'landing' },
    { done: event.formFields?.length > 3, label: 'Customize the registration form', to: 'form' },
    { done: event.tickets?.length > 0, label: 'Set up ticket categories', to: 'tickets' },
    { done: event.status === 'published', label: 'Publish the event', to: '' },
  ];
  const filled = data && data.capacity ? Math.min(100, Math.round((data.totalRegistrations / data.capacity) * 100)) : 0;

  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {loading || !data ? (
          [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-[124px]" />)
        ) : (
          <>
            <StatCard index={0} label="Registrations" value={data.totalRegistrations} icon={Users} accent="blue" hint={`of ${data.capacity} capacity`} />
            <StatCard index={1} label="Seats remaining" value={data.seatsRemaining} icon={Armchair} accent="mint" />
            <StatCard index={2} label="Page views" value={data.views} icon={Eye} accent="grape" />
            <StatCard index={3} label="Capacity filled" value={`${filled}%`} icon={Percent} accent="coral" hint="registrations / max seats" />
          </>
        )}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="card p-5 xl:col-span-2">
          <h2 className="font-bold text-ink">Registrations over time</h2>
          <p className="mb-4 text-xs text-ink-muted">Daily sign-ups</p>
          {data ? <TrendChart data={data.trend} height={260} /> : <Skeleton className="h-[260px]" />}
        </div>

        <div className="card p-5">
          <h2 className="mb-4 font-bold text-ink">By ticket category</h2>
          {!data ? (
            <Skeleton className="h-48" />
          ) : (
            <div className="space-y-5">
              {data.perTicket.map((t, i) => {
                const pct = Math.min(100, Math.round((t.sold / Math.max(1, t.quantity)) * 100));
                return (
                  <div key={t._id}>
                    <div className="flex items-baseline justify-between text-sm">
                      <span className={clsx('font-semibold', t.isActive ? 'text-ink' : 'text-ink-faint line-through')}>{t.name}</span>
                      <span className="text-xs font-semibold text-ink-muted">
                        <span className="text-base font-extrabold text-ink">{t.sold}</span> / {t.quantity} · {t.remaining} left
                      </span>
                    </div>
                    <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }} className={clsx('h-full rounded-full bg-gradient-to-r', BAR_COLORS[i % BAR_COLORS.length])} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="font-bold text-ink">Registration status</h2>
          <div className={clsx('mt-4 flex items-start gap-3 rounded-xl p-4', registrationState.open ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800')}>
            {registrationState.open ? <LockOpen className="mt-0.5 h-5 w-5" /> : <Lock className="mt-0.5 h-5 w-5" />}
            <div>
              <p className="font-bold">{registrationState.open ? 'Open for registrations' : 'Not accepting registrations'}</p>
              <p className="text-sm opacity-80">{registrationState.message}</p>
            </div>
          </div>
          {event.status !== 'cancelled' && (
            <div className="mt-4 flex flex-wrap gap-2">
              {event.registrationsClosed ? (
                <Button variant="soft" icon={LockOpen} loading={busy === 'reopen'} onClick={() => runAction('reopen', 'Registrations reopened')}>
                  Reopen registrations
                </Button>
              ) : (
                <Button variant="secondary" icon={Lock} loading={busy === 'close'} onClick={() => runAction('close', 'Registrations closed')}>
                  Close registrations
                </Button>
              )}
            </div>
          )}
        </div>

        <div className="card p-5">
          <h2 className="font-bold text-ink">Launch checklist</h2>
          <ul className="mt-4 space-y-2.5">
            {checklist.map((c) => (
              <li key={c.label} className="flex items-center gap-3 text-sm">
                {c.done ? <CheckCircle2 className="h-5 w-5 text-mint" /> : <Circle className="h-5 w-5 text-slate-300" />}
                <span className={clsx(c.done ? 'text-ink-muted line-through' : 'font-semibold text-ink')}>{c.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
