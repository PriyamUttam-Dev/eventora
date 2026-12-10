import { useCallback, useState } from 'react';
import { Link, NavLink, Outlet, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import clsx from 'clsx';
import toast from 'react-hot-toast';
import { ArrowLeft, Copy, ExternalLink, Eye, Globe, EyeOff } from 'lucide-react';
import { Button, ErrorState, PageLoader, StatusBadge } from '../../components/ui';
import { useApi } from '../../hooks/useApi';
import { api, assetUrl, getErrorMessage, publicEventUrl } from '../../lib/api';
import { fmtRange } from '../../lib/format';

const TABS = [
  { to: '', label: 'Overview', end: true },
  { to: 'participants', label: 'Participants' },
  { to: 'landing', label: 'Landing page' },
  { to: 'form', label: 'Registration form' },
  { to: 'tickets', label: 'Tickets' },
  { to: 'details', label: 'Details' },
  { to: 'settings', label: 'Settings' },
];

/** Shell for one event: header + tabs. Child tabs get the event through useOutletContext(). */
export default function EventWorkspace() {
  const { id } = useParams();
  const { data, setData, loading, error, reload } = useApi(`/events/${id}`);
  const [busy, setBusy] = useState('');

  const setEvent = useCallback((updater) => setData((d) => ({ ...d, event: typeof updater === 'function' ? updater(d.event) : updater })), [setData]);

  const runAction = useCallback(
    async (action, successMsg) => {
      setBusy(action);
      try {
        const { data: res } = await api.post(`/events/${id}/status`, { action });
        setData(res);
        toast.success(successMsg);
        return true;
      } catch (err) {
        toast.error(getErrorMessage(err));
        return false;
      } finally {
        setBusy('');
      }
    },
    [id, setData]
  );

  if (loading && !data) return <PageLoader label="Loading event…" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const { event, registrationState } = data;
  const url = publicEventUrl(event.slug);
  const isLive = event.status === 'published';

  return (
    <div>
      <Link to="/dashboard/events" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> All events
      </Link>

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="card mb-6 overflow-hidden">
        <div className="flex flex-col gap-5 p-5 md:flex-row md:items-center">
          <div className="h-20 w-full shrink-0 overflow-hidden rounded-xl md:w-32">
            {event.banner ? <img src={assetUrl(event.banner)} alt="" className="h-full w-full object-cover" /> : <div className="h-full w-full bg-gradient-to-br from-brand-500 to-grape" />}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-xl font-extrabold text-ink sm:text-2xl">{event.name}</h1>
              <StatusBadge status={event.status} takenDown={event.moderation?.takenDown} />
              {event.registrationsClosed && event.status !== 'cancelled' && <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700 ring-1 ring-amber-200">Registrations closed</span>}
            </div>
            <p className="mt-1 text-sm text-ink-muted">{fmtRange(event.startsAt, event.endsAt)}</p>
            <div className="mt-2 flex items-center gap-2">
              <code className="truncate rounded-lg bg-slate-100 px-2 py-1 text-xs text-ink-soft">{url.replace(/^https?:\/\//, '')}</code>
              <button
                onClick={() => navigator.clipboard.writeText(url).then(() => toast.success('Link copied'))}
                className="rounded-lg p-1.5 text-ink-muted hover:bg-slate-100 hover:text-ink"
                aria-label="Copy public link"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
              {isLive && (
                <a href={url} target="_blank" rel="noreferrer" className="rounded-lg p-1.5 text-ink-muted hover:bg-slate-100 hover:text-ink" aria-label="Open public page">
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" icon={Eye} to={`/dashboard/events/${event._id}/preview`} target="_blank">
              Preview
            </Button>
            {event.status !== 'cancelled' &&
              (isLive ? (
                <Button variant="secondary" icon={EyeOff} loading={busy === 'unpublish'} onClick={() => runAction('unpublish', 'Event unpublished')}>
                  Unpublish
                </Button>
              ) : (
                <Button icon={Globe} loading={busy === 'publish'} onClick={() => runAction('publish', 'Event is live! 🎉')} disabled={event.moderation?.takenDown}>
                  Publish
                </Button>
              ))}
          </div>
        </div>
        {event.moderation?.takenDown && (
          <div className="border-t border-rose-100 bg-rose-50 px-5 py-3 text-sm text-rose-700">
            <strong>Taken down by the platform admin.</strong> {event.moderation.reason}
          </div>
        )}
        <nav className="scrollbar-thin flex gap-1 overflow-x-auto border-t border-slate-100 px-3">
          {TABS.map((t) => (
            <NavLink
              key={t.to}
              to={t.to}
              end={t.end}
              className={({ isActive }) => clsx('relative whitespace-nowrap px-3 py-3 text-sm font-semibold transition', isActive ? 'text-brand-600' : 'text-ink-muted hover:text-ink')}
            >
              {({ isActive }) => (
                <>
                  {t.label}
                  {isActive && <motion.span layoutId="event-tab" className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-brand-500" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </motion.div>

      <Outlet context={{ event, registrationState, setEvent, setData, reload, runAction, busy }} />
    </div>
  );
}
